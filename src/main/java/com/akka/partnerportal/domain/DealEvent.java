package com.akka.partnerportal.domain;

import akka.javasdk.annotations.TypeName;
import java.time.Instant;

public sealed interface DealEvent {

    @TypeName("deal-registered")
    record DealRegistered(
            String dealName,
            String partnerId,
            String customerName,
            String projectName,
            long estimatedValue,
            String closeDate,
            String registrationType,
            String partnerContact,
            String group,
            String notes,
            Instant submissionDate) implements DealEvent {}

    @TypeName("deal-stage-advanced")
    record DealStageAdvanced(
            DealStage fromStage,
            DealStage toStage,
            Instant advancedAt) implements DealEvent {}

    @TypeName("deal-won")
    record DealWon(Instant wonAt) implements DealEvent {}

    @TypeName("deal-lost")
    record DealLost(Instant lostAt) implements DealEvent {}
}
