package com.akka.partnerportal.application;

import akka.Done;
import akka.javasdk.testkit.EventSourcedTestKit;
import com.akka.partnerportal.application.DealEntity.*;
import com.akka.partnerportal.domain.DealStage;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class DealEntityTest {

    private RegisterDealCommand validCommand() {
        return new RegisterDealCommand(
                "BigCorp - Migration - Acme", "partner-1",
                "BigCorp", "Cloud Migration", 50000000L,
                "2026-09-30", "New Business", "John Smith",
                "Enterprise", "Initial discovery");
    }

    @Test
    void shouldRegisterDeal() {
        var testKit = EventSourcedTestKit.of("deal-1", DealEntity::new);

        var result = testKit.method(DealEntity::register).invoke(validCommand());

        assertThat(result.isReply()).isTrue();
        assertThat(result.getReply()).isEqualTo(Done.getInstance());
        assertThat(testKit.getState().dealId()).isEqualTo("deal-1");
        assertThat(testKit.getState().stage()).isEqualTo(DealStage.SUBMITTED);
        assertThat(testKit.getState().customerName()).isEqualTo("BigCorp");
    }

    @Test
    void shouldRejectDuplicateRegistration() {
        var testKit = EventSourcedTestKit.of("deal-1", DealEntity::new);
        testKit.method(DealEntity::register).invoke(validCommand());

        var result = testKit.method(DealEntity::register).invoke(validCommand());

        assertThat(result.isError()).isTrue();
        assertThat(result.getError()).contains("already exists");
    }

    @Test
    void shouldRejectEmptyDealName() {
        var testKit = EventSourcedTestKit.of("deal-1", DealEntity::new);

        var result = testKit.method(DealEntity::register).invoke(
                new RegisterDealCommand("", "p1", "BigCorp", "Proj",
                        100L, "2026-09-30", "New", "John", "Grp", ""));

        assertThat(result.isError()).isTrue();
        assertThat(result.getError()).contains("Deal name is required");
    }

    @Test
    void shouldRejectZeroValue() {
        var testKit = EventSourcedTestKit.of("deal-1", DealEntity::new);

        var result = testKit.method(DealEntity::register).invoke(
                new RegisterDealCommand("Name", "p1", "BigCorp", "Proj",
                        0L, "2026-09-30", "New", "John", "Grp", ""));

        assertThat(result.isError()).isTrue();
        assertThat(result.getError()).contains("greater than 0");
    }

    @Test
    void shouldAdvanceThroughAllStages() {
        var testKit = EventSourcedTestKit.of("deal-1", DealEntity::new);
        testKit.method(DealEntity::register).invoke(validCommand());

        testKit.method(DealEntity::advanceStage)
                .invoke(new AdvanceStageCommand(DealStage.PARTNER_MANAGER_REVIEW));
        assertThat(testKit.getState().stage()).isEqualTo(DealStage.PARTNER_MANAGER_REVIEW);

        testKit.method(DealEntity::advanceStage)
                .invoke(new AdvanceStageCommand(DealStage.PARTNER_MANAGER_APPROVED));
        assertThat(testKit.getState().stage()).isEqualTo(DealStage.PARTNER_MANAGER_APPROVED);

        testKit.method(DealEntity::advanceStage)
                .invoke(new AdvanceStageCommand(DealStage.CRO_REVIEW));
        assertThat(testKit.getState().stage()).isEqualTo(DealStage.CRO_REVIEW);

        testKit.method(DealEntity::advanceStage)
                .invoke(new AdvanceStageCommand(DealStage.APPROVED));
        assertThat(testKit.getState().stage()).isEqualTo(DealStage.APPROVED);
    }

    @Test
    void shouldRejectInvalidTransition() {
        var testKit = EventSourcedTestKit.of("deal-1", DealEntity::new);
        testKit.method(DealEntity::register).invoke(validCommand());

        var result = testKit.method(DealEntity::advanceStage)
                .invoke(new AdvanceStageCommand(DealStage.APPROVED));

        assertThat(result.isError()).isTrue();
        assertThat(result.getError()).contains("Invalid transition");
    }

    @Test
    void shouldCloseDealAsWon() {
        var testKit = EventSourcedTestKit.of("deal-1", DealEntity::new);
        testKit.method(DealEntity::register).invoke(validCommand());
        testKit.method(DealEntity::advanceStage).invoke(new AdvanceStageCommand(DealStage.PARTNER_MANAGER_REVIEW));
        testKit.method(DealEntity::advanceStage).invoke(new AdvanceStageCommand(DealStage.PARTNER_MANAGER_APPROVED));
        testKit.method(DealEntity::advanceStage).invoke(new AdvanceStageCommand(DealStage.CRO_REVIEW));
        testKit.method(DealEntity::advanceStage).invoke(new AdvanceStageCommand(DealStage.APPROVED));

        var result = testKit.method(DealEntity::closeDeal).invoke(new CloseDealCommand("WON"));

        assertThat(result.isReply()).isTrue();
        assertThat(testKit.getState().stage()).isEqualTo(DealStage.WON);
    }

    @Test
    void shouldCloseDealAsLost() {
        var testKit = EventSourcedTestKit.of("deal-1", DealEntity::new);
        testKit.method(DealEntity::register).invoke(validCommand());
        testKit.method(DealEntity::advanceStage).invoke(new AdvanceStageCommand(DealStage.PARTNER_MANAGER_REVIEW));
        testKit.method(DealEntity::advanceStage).invoke(new AdvanceStageCommand(DealStage.PARTNER_MANAGER_APPROVED));
        testKit.method(DealEntity::advanceStage).invoke(new AdvanceStageCommand(DealStage.CRO_REVIEW));
        testKit.method(DealEntity::advanceStage).invoke(new AdvanceStageCommand(DealStage.APPROVED));

        var result = testKit.method(DealEntity::closeDeal).invoke(new CloseDealCommand("LOST"));

        assertThat(result.isReply()).isTrue();
        assertThat(testKit.getState().stage()).isEqualTo(DealStage.LOST);
    }

    @Test
    void shouldRejectCloseFromNonApprovedStage() {
        var testKit = EventSourcedTestKit.of("deal-1", DealEntity::new);
        testKit.method(DealEntity::register).invoke(validCommand());

        var result = testKit.method(DealEntity::closeDeal).invoke(new CloseDealCommand("WON"));

        assertThat(result.isError()).isTrue();
    }

    @Test
    void shouldGetDeal() {
        var testKit = EventSourcedTestKit.of("deal-1", DealEntity::new);
        testKit.method(DealEntity::register).invoke(validCommand());

        var result = testKit.method(DealEntity::getDeal).invoke();

        assertThat(result.isReply()).isTrue();
        assertThat(result.getReply().dealName()).isEqualTo("BigCorp - Migration - Acme");
    }

    @Test
    void shouldRejectGetOnNonExistentDeal() {
        var testKit = EventSourcedTestKit.of("deal-1", DealEntity::new);

        var result = testKit.method(DealEntity::getDeal).invoke();

        assertThat(result.isError()).isTrue();
    }
}
