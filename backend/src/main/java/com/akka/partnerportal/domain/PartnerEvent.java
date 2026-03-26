package com.akka.partnerportal.domain;

import akka.javasdk.annotations.TypeName;
import java.time.Instant;

public sealed interface PartnerEvent {

    @TypeName("partner-created")
    record PartnerCreated(
            String companyName,
            String accountOwner,
            String companyAddress,
            String website,
            PartnerType partnerType,
            String region,
            Instant dateCreated) implements PartnerEvent {}

    @TypeName("partner-updated")
    record PartnerUpdated(
            String companyName,
            String accountOwner,
            String companyAddress,
            String website,
            String region) implements PartnerEvent {}

    @TypeName("compliance-status-changed")
    record ComplianceStatusChanged(
            ComplianceStatus newStatus,
            Instant changedAt) implements PartnerEvent {}

    @TypeName("allbound-status-changed")
    record AllboundStatusChanged(
            AllboundStatus newStatus,
            Instant changedAt) implements PartnerEvent {}

    @TypeName("active-status-changed")
    record ActiveStatusChanged(
            boolean active,
            Instant changedAt) implements PartnerEvent {}

    @TypeName("user-added")
    record UserAdded(
            String name,
            String email,
            UserRole role) implements PartnerEvent {}

    @TypeName("user-removed")
    record UserRemoved(String email) implements PartnerEvent {}
}
