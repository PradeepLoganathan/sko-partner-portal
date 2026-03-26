package com.akka.partnerportal.domain;

import java.time.Duration;
import java.time.Instant;

public record DealExclusivity(String partnerId, String dealId, Instant registrationDate) {

    private static final Duration EXCLUSIVITY_WINDOW = Duration.ofDays(90);

    public boolean isExpired(Instant now) {
        return Duration.between(registrationDate, now).compareTo(EXCLUSIVITY_WINDOW) > 0;
    }

    public static String normalizeKey(String customerName, String projectName) {
        return customerName.trim().toLowerCase() + "::" + projectName.trim().toLowerCase();
    }
}
