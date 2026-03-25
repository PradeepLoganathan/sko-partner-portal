package com.akka.partnerportal.application;

import akka.javasdk.annotations.Component;
import akka.javasdk.keyvalueentity.KeyValueEntity;
import com.akka.partnerportal.domain.DealExclusivity;

import java.time.Instant;

@Component(id = "deal-exclusivity")
public class DealExclusivityEntity extends KeyValueEntity<DealExclusivity> {

    public record ClaimRequest(String partnerId, String dealId) {}

    public record ClaimResult(boolean success, String message) {}

    public Effect<ClaimResult> claim(ClaimRequest request) {
        var now = Instant.now();
        var existing = currentState();

        if (existing == null) {
            var claim = new DealExclusivity(request.partnerId(), request.dealId(), now);
            return effects()
                    .updateState(claim)
                    .thenReply(new ClaimResult(true, "Exclusivity claimed"));
        }

        if (existing.isExpired(now)) {
            var claim = new DealExclusivity(request.partnerId(), request.dealId(), now);
            return effects()
                    .updateState(claim)
                    .thenReply(new ClaimResult(true, "Exclusivity claimed (previous expired)"));
        }

        if (existing.partnerId().equals(request.partnerId())) {
            return effects()
                    .reply(new ClaimResult(false, "Duplicate registration: you already registered this customer+project combination"));
        }

        return effects()
                .reply(new ClaimResult(false,
                        "Exclusivity conflict: customer+project combination already registered by another partner within the 90-day window"));
    }

    public ReadOnlyEffect<DealExclusivity> get() {
        if (currentState() == null) {
            return effects().error("No exclusivity claim found");
        }
        return effects().reply(currentState());
    }
}
