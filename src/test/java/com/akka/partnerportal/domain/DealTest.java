package com.akka.partnerportal.domain;

import org.junit.jupiter.api.Test;

import java.time.Duration;
import java.time.Instant;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class DealTest {

    private Deal createDeal(DealStage stage) {
        return new Deal("deal-1", "BigCorp - Migration", "partner-1",
                "BigCorp", "Migration", 50000000L, "2026-09-30",
                "New Business", "John", "Enterprise", stage,
                "notes", Instant.now(), Instant.now());
    }

    // --- DealStage transition tests ---

    @Test
    void submittedCanTransitionToPartnerManagerReview() {
        assertThat(DealStage.SUBMITTED.canTransitionTo(DealStage.PARTNER_MANAGER_REVIEW)).isTrue();
    }

    @Test
    void submittedCannotSkipToApproved() {
        assertThat(DealStage.SUBMITTED.canTransitionTo(DealStage.APPROVED)).isFalse();
    }

    @Test
    void partnerManagerReviewCanTransitionToPartnerManagerApproved() {
        assertThat(DealStage.PARTNER_MANAGER_REVIEW.canTransitionTo(DealStage.PARTNER_MANAGER_APPROVED)).isTrue();
    }

    @Test
    void partnerManagerApprovedCanTransitionToCroReview() {
        assertThat(DealStage.PARTNER_MANAGER_APPROVED.canTransitionTo(DealStage.CRO_REVIEW)).isTrue();
    }

    @Test
    void croReviewCanTransitionToApproved() {
        assertThat(DealStage.CRO_REVIEW.canTransitionTo(DealStage.APPROVED)).isTrue();
    }

    @Test
    void approvedCanTransitionToWonOrLost() {
        assertThat(DealStage.APPROVED.canTransitionTo(DealStage.WON)).isTrue();
        assertThat(DealStage.APPROVED.canTransitionTo(DealStage.LOST)).isTrue();
    }

    @Test
    void terminalStagesCannotTransition() {
        assertThat(DealStage.WON.isTerminal()).isTrue();
        assertThat(DealStage.LOST.isTerminal()).isTrue();
        assertThat(DealStage.WON.canTransitionTo(DealStage.SUBMITTED)).isFalse();
        assertThat(DealStage.LOST.canTransitionTo(DealStage.SUBMITTED)).isFalse();
    }

    @Test
    void nonTerminalStagesAreNotTerminal() {
        assertThat(DealStage.SUBMITTED.isTerminal()).isFalse();
        assertThat(DealStage.APPROVED.isTerminal()).isFalse();
    }

    // --- Deal domain logic tests ---

    @Test
    void shouldAdvanceStageSuccessfully() {
        var deal = createDeal(DealStage.SUBMITTED);
        var advanced = deal.advanceStage(DealStage.PARTNER_MANAGER_REVIEW, Instant.now());
        assertThat(advanced.stage()).isEqualTo(DealStage.PARTNER_MANAGER_REVIEW);
    }

    @Test
    void shouldRejectInvalidTransition() {
        var deal = createDeal(DealStage.SUBMITTED);
        assertThatThrownBy(() -> deal.advanceStage(DealStage.APPROVED, Instant.now()))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("Cannot transition");
    }

    @Test
    void shouldMarkWon() {
        var deal = createDeal(DealStage.APPROVED);
        var won = deal.markWon(Instant.now());
        assertThat(won.stage()).isEqualTo(DealStage.WON);
    }

    @Test
    void shouldMarkLost() {
        var deal = createDeal(DealStage.APPROVED);
        var lost = deal.markLost(Instant.now());
        assertThat(lost.stage()).isEqualTo(DealStage.LOST);
    }

    @Test
    void shouldRejectWonFromNonApproved() {
        var deal = createDeal(DealStage.SUBMITTED);
        assertThatThrownBy(() -> deal.markWon(Instant.now()))
                .isInstanceOf(IllegalStateException.class);
    }

    // --- DealExclusivity tests ---

    @Test
    void shouldNormalizeKey() {
        assertThat(DealExclusivity.normalizeKey("  BigCorp  ", "  Cloud Migration  "))
                .isEqualTo("bigcorp::cloud migration");
    }

    @Test
    void shouldDetectExpiredClaim() {
        var claim = new DealExclusivity("p1", "d1", Instant.now().minus(Duration.ofDays(91)));
        assertThat(claim.isExpired(Instant.now())).isTrue();
    }

    @Test
    void shouldDetectActiveClaim() {
        var claim = new DealExclusivity("p1", "d1", Instant.now().minus(Duration.ofDays(30)));
        assertThat(claim.isExpired(Instant.now())).isFalse();
    }
}
