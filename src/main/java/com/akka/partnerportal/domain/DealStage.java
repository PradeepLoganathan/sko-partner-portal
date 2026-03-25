package com.akka.partnerportal.domain;

import java.util.Set;

public enum DealStage {
    SUBMITTED,
    PARTNER_MANAGER_REVIEW,
    PARTNER_MANAGER_APPROVED,
    CRO_REVIEW,
    APPROVED,
    WON,
    LOST;

    public boolean isTerminal() {
        return this == WON || this == LOST;
    }

    public boolean canTransitionTo(DealStage target) {
        return allowedTransitions().contains(target);
    }

    private Set<DealStage> allowedTransitions() {
        return switch (this) {
            case SUBMITTED -> Set.of(PARTNER_MANAGER_REVIEW);
            case PARTNER_MANAGER_REVIEW -> Set.of(PARTNER_MANAGER_APPROVED);
            case PARTNER_MANAGER_APPROVED -> Set.of(CRO_REVIEW);
            case CRO_REVIEW -> Set.of(APPROVED);
            case APPROVED -> Set.of(WON, LOST);
            case WON, LOST -> Set.of();
        };
    }
}
