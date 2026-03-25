package com.akka.partnerportal.application;

import akka.Done;
import akka.javasdk.annotations.Component;
import akka.javasdk.eventsourcedentity.EventSourcedEntity;
import akka.javasdk.eventsourcedentity.EventSourcedEntityContext;
import com.akka.partnerportal.domain.*;
import com.akka.partnerportal.domain.DealEvent.*;

import java.time.Instant;

@Component(id = "deal")
public class DealEntity extends EventSourcedEntity<Deal, DealEvent> {

    private final String entityId;

    public DealEntity(EventSourcedEntityContext context) {
        this.entityId = context.entityId();
    }

    @Override
    public Deal emptyState() {
        return null;
    }

    // --- Command records ---

    public record RegisterDealCommand(
            String dealName,
            String partnerId,
            String customerName,
            String projectName,
            long estimatedValue,
            String closeDate,
            String registrationType,
            String partnerContact,
            String group,
            String notes) {}

    public record AdvanceStageCommand(DealStage toStage) {}

    public record CloseDealCommand(String outcome) {}

    // --- Command Handlers ---

    public Effect<Done> register(RegisterDealCommand command) {
        if (currentState() != null) {
            return effects().error("Deal already exists");
        }
        if (command.dealName() == null || command.dealName().isBlank()) {
            return effects().error("Deal name is required");
        }
        if (command.customerName() == null || command.customerName().isBlank()) {
            return effects().error("Customer name is required");
        }
        if (command.projectName() == null || command.projectName().isBlank()) {
            return effects().error("Project name is required");
        }
        if (command.estimatedValue() <= 0) {
            return effects().error("Estimated value must be greater than 0");
        }

        var event = new DealRegistered(
                command.dealName(),
                command.partnerId(),
                command.customerName(),
                command.projectName(),
                command.estimatedValue(),
                command.closeDate(),
                command.registrationType(),
                command.partnerContact(),
                command.group(),
                command.notes(),
                Instant.now());
        return effects().persist(event).thenReply(__ -> Done.getInstance());
    }

    public Effect<Done> advanceStage(AdvanceStageCommand command) {
        if (currentState() == null) {
            return effects().error("Deal not found");
        }
        if (!currentState().stage().canTransitionTo(command.toStage())) {
            return effects().error("Invalid transition from " + currentState().stage() + " to " + command.toStage());
        }
        var event = new DealStageAdvanced(currentState().stage(), command.toStage(), Instant.now());
        return effects().persist(event).thenReply(__ -> Done.getInstance());
    }

    public Effect<Done> closeDeal(CloseDealCommand command) {
        if (currentState() == null) {
            return effects().error("Deal not found");
        }
        var now = Instant.now();
        DealEvent event = switch (command.outcome().toUpperCase()) {
            case "WON" -> {
                if (!currentState().stage().canTransitionTo(DealStage.WON)) {
                    yield null;
                }
                yield new DealWon(now);
            }
            case "LOST" -> {
                if (!currentState().stage().canTransitionTo(DealStage.LOST)) {
                    yield null;
                }
                yield new DealLost(now);
            }
            default -> null;
        };

        if (event == null) {
            return effects().error("Cannot close deal: invalid outcome or current stage does not allow closing");
        }
        return effects().persist(event).thenReply(__ -> Done.getInstance());
    }

    public ReadOnlyEffect<Deal> getDeal() {
        if (currentState() == null) {
            return effects().error("Deal not found");
        }
        return effects().reply(currentState());
    }

    // --- Event Handlers ---

    @Override
    public Deal applyEvent(DealEvent event) {
        return switch (event) {
            case DealRegistered e -> new Deal(
                    entityId,
                    e.dealName(),
                    e.partnerId(),
                    e.customerName(),
                    e.projectName(),
                    e.estimatedValue(),
                    e.closeDate(),
                    e.registrationType(),
                    e.partnerContact(),
                    e.group(),
                    DealStage.SUBMITTED,
                    e.notes(),
                    e.submissionDate(),
                    e.submissionDate());
            case DealStageAdvanced e -> currentState().advanceStage(e.toStage(), e.advancedAt());
            case DealWon e -> currentState().markWon(e.wonAt());
            case DealLost e -> currentState().markLost(e.lostAt());
        };
    }
}
