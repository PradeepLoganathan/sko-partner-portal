package com.akka.partnerportal.application;

import akka.Done;
import akka.javasdk.annotations.Component;
import akka.javasdk.eventsourcedentity.EventSourcedEntity;
import akka.javasdk.eventsourcedentity.EventSourcedEntityContext;
import com.akka.partnerportal.domain.*;
import com.akka.partnerportal.domain.PartnerEvent.*;

import java.time.Instant;
import java.util.List;

@Component(id = "partner")
public class PartnerEntity extends EventSourcedEntity<Partner, PartnerEvent> {

    private final String entityId;

    public PartnerEntity(EventSourcedEntityContext context) {
        this.entityId = context.entityId();
    }

    @Override
    public Partner emptyState() {
        return null;
    }

    // --- Command Handlers ---

    public record CreatePartnerCommand(
            String companyName,
            String accountOwner,
            String companyAddress,
            String website,
            PartnerType partnerType,
            String region) {}

    public Effect<Done> create(CreatePartnerCommand command) {
        if (currentState() != null) {
            return effects().error("Partner already exists");
        }
        if (command.companyName() == null || command.companyName().isBlank()) {
            return effects().error("Company name is required");
        }
        var event = new PartnerCreated(
                command.companyName(),
                command.accountOwner(),
                command.companyAddress(),
                command.website(),
                command.partnerType(),
                command.region(),
                Instant.now());
        return effects().persist(event).thenReply(__ -> Done.getInstance());
    }

    public record UpdatePartnerCommand(
            String companyName,
            String accountOwner,
            String companyAddress,
            String website,
            String region) {}

    public Effect<Done> update(UpdatePartnerCommand command) {
        if (currentState() == null) {
            return effects().error("Partner not found");
        }
        if (command.companyName() == null || command.companyName().isBlank()) {
            return effects().error("Company name is required");
        }
        var event = new PartnerUpdated(
                command.companyName(),
                command.accountOwner(),
                command.companyAddress(),
                command.website(),
                command.region());
        return effects().persist(event).thenReply(__ -> Done.getInstance());
    }

    public record ChangeComplianceStatusCommand(ComplianceStatus status) {}

    public Effect<Done> changeComplianceStatus(ChangeComplianceStatusCommand command) {
        if (currentState() == null) {
            return effects().error("Partner not found");
        }
        var event = new ComplianceStatusChanged(command.status(), Instant.now());
        return effects().persist(event).thenReply(__ -> Done.getInstance());
    }

    public record ChangeAllboundStatusCommand(AllboundStatus status) {}

    public Effect<Done> changeAllboundStatus(ChangeAllboundStatusCommand command) {
        if (currentState() == null) {
            return effects().error("Partner not found");
        }
        var event = new AllboundStatusChanged(command.status(), Instant.now());
        return effects().persist(event).thenReply(__ -> Done.getInstance());
    }

    public record ChangeActiveStatusCommand(boolean active) {}

    public Effect<Done> changeActiveStatus(ChangeActiveStatusCommand command) {
        if (currentState() == null) {
            return effects().error("Partner not found");
        }
        var event = new ActiveStatusChanged(command.active(), Instant.now());
        return effects().persist(event).thenReply(__ -> Done.getInstance());
    }

    public record AddUserCommand(String name, String email, UserRole role) {}

    public Effect<Done> addUser(AddUserCommand command) {
        if (currentState() == null) {
            return effects().error("Partner not found");
        }
        if (command.email() == null || command.email().isBlank()) {
            return effects().error("Email is required");
        }
        if (currentState().hasUser(command.email())) {
            return effects().error("User with email " + command.email() + " already exists");
        }
        var event = new UserAdded(command.name(), command.email(), command.role());
        return effects().persist(event).thenReply(__ -> Done.getInstance());
    }

    public Effect<Done> removeUser(String email) {
        if (currentState() == null) {
            return effects().error("Partner not found");
        }
        if (!currentState().hasUser(email)) {
            return effects().error("User with email " + email + " not found");
        }
        var event = new UserRemoved(email);
        return effects().persist(event).thenReply(__ -> Done.getInstance());
    }

    public ReadOnlyEffect<Partner> getPartner() {
        if (currentState() == null) {
            return effects().error("Partner not found");
        }
        return effects().reply(currentState());
    }

    // --- Event Handlers ---

    @Override
    public Partner applyEvent(PartnerEvent event) {
        return switch (event) {
            case PartnerCreated e -> new Partner(
                    entityId,
                    e.companyName(),
                    e.accountOwner(),
                    e.companyAddress(),
                    e.website(),
                    e.partnerType(),
                    e.region(),
                    ComplianceStatus.COMPLIANT,
                    AllboundStatus.ACTIVE,
                    true,
                    List.of(),
                    e.dateCreated());
            case PartnerUpdated e -> currentState().withUpdated(
                    e.companyName(), e.accountOwner(), e.companyAddress(),
                    e.website(), e.region());
            case ComplianceStatusChanged e -> currentState().withComplianceStatus(e.newStatus());
            case AllboundStatusChanged e -> currentState().withAllboundStatus(e.newStatus());
            case ActiveStatusChanged e -> currentState().withActive(e.active());
            case UserAdded e -> currentState().addUser(new PartnerUser(e.name(), e.email(), e.role()));
            case UserRemoved e -> currentState().removeUser(e.email());
        };
    }
}
