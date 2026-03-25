package com.akka.partnerportal.application;

import akka.Done;
import akka.javasdk.testkit.EventSourcedTestKit;
import com.akka.partnerportal.domain.*;
import com.akka.partnerportal.application.PartnerEntity.*;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class PartnerEntityTest {

    @Test
    void shouldCreatePartner() {
        var testKit = EventSourcedTestKit.of("partner-1", PartnerEntity::new);

        var result = testKit.method(PartnerEntity::create)
                .invoke(new CreatePartnerCommand(
                        "Acme Consulting", "Jane Doe", "123 Main St",
                        "https://acme.com", PartnerType.CONSULTING, "APAC-South"));

        assertThat(result.isReply()).isTrue();
        assertThat(result.getReply()).isEqualTo(Done.getInstance());

        var state = testKit.getState();
        assertThat(state.partnerId()).isEqualTo("partner-1");
        assertThat(state.companyName()).isEqualTo("Acme Consulting");
        assertThat(state.partnerType()).isEqualTo(PartnerType.CONSULTING);
        assertThat(state.active()).isTrue();
        assertThat(state.complianceStatus()).isEqualTo(ComplianceStatus.COMPLIANT);
        assertThat(state.users()).isEmpty();
    }

    @Test
    void shouldRejectDuplicateCreate() {
        var testKit = EventSourcedTestKit.of("partner-1", PartnerEntity::new);

        testKit.method(PartnerEntity::create)
                .invoke(new CreatePartnerCommand(
                        "Acme", "Jane", "123 St", "https://acme.com",
                        PartnerType.CONSULTING, "APAC-South"));

        var result = testKit.method(PartnerEntity::create)
                .invoke(new CreatePartnerCommand(
                        "Acme2", "Jane2", "456 St", "https://acme2.com",
                        PartnerType.ISV, "EMEA"));

        assertThat(result.isError()).isTrue();
        assertThat(result.getError()).contains("already exists");
    }

    @Test
    void shouldRejectCreateWithEmptyName() {
        var testKit = EventSourcedTestKit.of("partner-1", PartnerEntity::new);

        var result = testKit.method(PartnerEntity::create)
                .invoke(new CreatePartnerCommand(
                        "", "Jane", "123 St", "https://acme.com",
                        PartnerType.CONSULTING, "APAC-South"));

        assertThat(result.isError()).isTrue();
        assertThat(result.getError()).contains("Company name is required");
    }

    @Test
    void shouldUpdatePartner() {
        var testKit = EventSourcedTestKit.of("partner-1", PartnerEntity::new);
        testKit.method(PartnerEntity::create)
                .invoke(new CreatePartnerCommand(
                        "Acme", "Jane", "123 St", "https://acme.com",
                        PartnerType.CONSULTING, "APAC-South"));

        var result = testKit.method(PartnerEntity::update)
                .invoke(new UpdatePartnerCommand(
                        "Acme Updated", "New Owner", "456 New St",
                        "https://new.com", "EMEA"));

        assertThat(result.isReply()).isTrue();
        var state = testKit.getState();
        assertThat(state.companyName()).isEqualTo("Acme Updated");
        assertThat(state.region()).isEqualTo("EMEA");
        assertThat(state.partnerType()).isEqualTo(PartnerType.CONSULTING);
    }

    @Test
    void shouldChangeComplianceStatus() {
        var testKit = EventSourcedTestKit.of("partner-1", PartnerEntity::new);
        testKit.method(PartnerEntity::create)
                .invoke(new CreatePartnerCommand(
                        "Acme", "Jane", "123 St", "https://acme.com",
                        PartnerType.CONSULTING, "APAC-South"));

        var result = testKit.method(PartnerEntity::changeComplianceStatus)
                .invoke(new ChangeComplianceStatusCommand(ComplianceStatus.EXPIRED));

        assertThat(result.isReply()).isTrue();
        assertThat(testKit.getState().complianceStatus()).isEqualTo(ComplianceStatus.EXPIRED);
    }

    @Test
    void shouldChangeAllboundStatus() {
        var testKit = EventSourcedTestKit.of("partner-1", PartnerEntity::new);
        testKit.method(PartnerEntity::create)
                .invoke(new CreatePartnerCommand(
                        "Acme", "Jane", "123 St", "https://acme.com",
                        PartnerType.CONSULTING, "APAC-South"));

        var result = testKit.method(PartnerEntity::changeAllboundStatus)
                .invoke(new ChangeAllboundStatusCommand(AllboundStatus.INACTIVE));

        assertThat(result.isReply()).isTrue();
        assertThat(testKit.getState().allboundStatus()).isEqualTo(AllboundStatus.INACTIVE);
    }

    @Test
    void shouldChangeActiveStatus() {
        var testKit = EventSourcedTestKit.of("partner-1", PartnerEntity::new);
        testKit.method(PartnerEntity::create)
                .invoke(new CreatePartnerCommand(
                        "Acme", "Jane", "123 St", "https://acme.com",
                        PartnerType.CONSULTING, "APAC-South"));

        var result = testKit.method(PartnerEntity::changeActiveStatus)
                .invoke(new ChangeActiveStatusCommand(false));

        assertThat(result.isReply()).isTrue();
        assertThat(testKit.getState().active()).isFalse();
    }

    @Test
    void shouldAddUser() {
        var testKit = EventSourcedTestKit.of("partner-1", PartnerEntity::new);
        testKit.method(PartnerEntity::create)
                .invoke(new CreatePartnerCommand(
                        "Acme", "Jane", "123 St", "https://acme.com",
                        PartnerType.CONSULTING, "APAC-South"));

        var result = testKit.method(PartnerEntity::addUser)
                .invoke(new AddUserCommand("John Smith", "john@acme.com", UserRole.ENGINEER));

        assertThat(result.isReply()).isTrue();
        assertThat(testKit.getState().users()).hasSize(1);
        assertThat(testKit.getState().users().getFirst().email()).isEqualTo("john@acme.com");
    }

    @Test
    void shouldRejectDuplicateUser() {
        var testKit = EventSourcedTestKit.of("partner-1", PartnerEntity::new);
        testKit.method(PartnerEntity::create)
                .invoke(new CreatePartnerCommand(
                        "Acme", "Jane", "123 St", "https://acme.com",
                        PartnerType.CONSULTING, "APAC-South"));
        testKit.method(PartnerEntity::addUser)
                .invoke(new AddUserCommand("John", "john@acme.com", UserRole.ENGINEER));

        var result = testKit.method(PartnerEntity::addUser)
                .invoke(new AddUserCommand("John2", "john@acme.com", UserRole.SELLER));

        assertThat(result.isError()).isTrue();
        assertThat(result.getError()).contains("already exists");
    }

    @Test
    void shouldRemoveUser() {
        var testKit = EventSourcedTestKit.of("partner-1", PartnerEntity::new);
        testKit.method(PartnerEntity::create)
                .invoke(new CreatePartnerCommand(
                        "Acme", "Jane", "123 St", "https://acme.com",
                        PartnerType.CONSULTING, "APAC-South"));
        testKit.method(PartnerEntity::addUser)
                .invoke(new AddUserCommand("John", "john@acme.com", UserRole.ENGINEER));

        var result = testKit.method(PartnerEntity::removeUser)
                .invoke("john@acme.com");

        assertThat(result.isReply()).isTrue();
        assertThat(testKit.getState().users()).isEmpty();
    }

    @Test
    void shouldRejectRemoveNonExistentUser() {
        var testKit = EventSourcedTestKit.of("partner-1", PartnerEntity::new);
        testKit.method(PartnerEntity::create)
                .invoke(new CreatePartnerCommand(
                        "Acme", "Jane", "123 St", "https://acme.com",
                        PartnerType.CONSULTING, "APAC-South"));

        var result = testKit.method(PartnerEntity::removeUser)
                .invoke("nobody@acme.com");

        assertThat(result.isError()).isTrue();
        assertThat(result.getError()).contains("not found");
    }

    @Test
    void shouldGetPartner() {
        var testKit = EventSourcedTestKit.of("partner-1", PartnerEntity::new);
        testKit.method(PartnerEntity::create)
                .invoke(new CreatePartnerCommand(
                        "Acme", "Jane", "123 St", "https://acme.com",
                        PartnerType.CONSULTING, "APAC-South"));

        var result = testKit.method(PartnerEntity::getPartner).invoke();

        assertThat(result.isReply()).isTrue();
        assertThat(result.getReply().companyName()).isEqualTo("Acme");
    }

    @Test
    void shouldRejectGetOnNonExistentPartner() {
        var testKit = EventSourcedTestKit.of("partner-1", PartnerEntity::new);

        var result = testKit.method(PartnerEntity::getPartner).invoke();

        assertThat(result.isError()).isTrue();
        assertThat(result.getError()).contains("not found");
    }
}
