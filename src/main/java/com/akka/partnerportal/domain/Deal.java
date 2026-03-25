package com.akka.partnerportal.domain;

import java.time.Instant;

public record Deal(
        String dealId,
        String dealName,
        String partnerId,
        String customerName,
        String projectName,
        long estimatedValue,
        String closeDate,
        String registrationType,
        String partnerContact,
        String group,
        DealStage stage,
        String notes,
        Instant submissionDate,
        Instant lastUpdatedDate) {

    public Deal advanceStage(DealStage toStage, Instant at) {
        if (!stage.canTransitionTo(toStage)) {
            throw new IllegalStateException(
                    "Cannot transition from " + stage + " to " + toStage);
        }
        return new Deal(dealId, dealName, partnerId, customerName, projectName,
                estimatedValue, closeDate, registrationType, partnerContact, group,
                toStage, notes, submissionDate, at);
    }

    public Deal markWon(Instant at) {
        return advanceStage(DealStage.WON, at);
    }

    public Deal markLost(Instant at) {
        return advanceStage(DealStage.LOST, at);
    }
}
