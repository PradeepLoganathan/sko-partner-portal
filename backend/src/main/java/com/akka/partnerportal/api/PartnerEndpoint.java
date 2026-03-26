package com.akka.partnerportal.api;

import akka.http.javadsl.model.HttpResponse;
import akka.javasdk.annotations.Acl;
import akka.javasdk.annotations.http.*;
import akka.javasdk.client.ComponentClient;
import akka.javasdk.http.AbstractHttpEndpoint;
import akka.javasdk.http.HttpResponses;
import com.akka.partnerportal.application.PartnerEntity;
import com.akka.partnerportal.application.PartnerEntity.*;
import com.akka.partnerportal.application.PartnersByFilterView;
import com.akka.partnerportal.application.PartnersByFilterView.PartnerEntries;
import com.akka.partnerportal.domain.*;

import java.util.UUID;

@HttpEndpoint("/partners")
@Acl(allow = @Acl.Matcher(principal = Acl.Principal.ALL))
public class PartnerEndpoint extends AbstractHttpEndpoint {

    private final ComponentClient componentClient;

    public PartnerEndpoint(ComponentClient componentClient) {
        this.componentClient = componentClient;
    }

    // --- Request/Response types ---

    public record CreatePartnerRequest(
            String companyName,
            String accountOwner,
            String companyAddress,
            String website,
            String partnerType,
            String region) {}

    public record CreatePartnerResponse(String partnerId) {}

    public record UpdatePartnerRequest(
            String companyName,
            String accountOwner,
            String companyAddress,
            String website,
            String region) {}

    public record ComplianceStatusRequest(String status) {}
    public record AllboundStatusRequest(String status) {}
    public record ActiveStatusRequest(boolean active) {}

    public record AddUserRequest(String name, String email, String role) {}

    public record PartnerResponse(
            String partnerId,
            String companyName,
            String accountOwner,
            String companyAddress,
            String website,
            String partnerType,
            String region,
            String complianceStatus,
            String allboundStatus,
            boolean active,
            java.util.List<PartnerUser> users,
            java.time.Instant dateCreated) {

        static PartnerResponse fromDomain(Partner partner) {
            return new PartnerResponse(
                    partner.partnerId(),
                    partner.companyName(),
                    partner.accountOwner(),
                    partner.companyAddress(),
                    partner.website(),
                    partner.partnerType().name(),
                    partner.region(),
                    partner.complianceStatus().name(),
                    partner.allboundStatus().name(),
                    partner.active(),
                    partner.users(),
                    partner.dateCreated());
        }
    }

    // --- Endpoints ---

    @Post("/")
    public HttpResponse create(CreatePartnerRequest request) {
        var partnerId = UUID.randomUUID().toString();
        componentClient.forEventSourcedEntity(partnerId)
                .method(PartnerEntity::create)
                .invoke(new CreatePartnerCommand(
                        request.companyName(),
                        request.accountOwner(),
                        request.companyAddress(),
                        request.website(),
                        PartnerType.valueOf(request.partnerType()),
                        request.region()));
        return HttpResponses.created(new CreatePartnerResponse(partnerId));
    }

    @Get("/{partnerId}")
    public PartnerResponse get(String partnerId) {
        var partner = componentClient.forEventSourcedEntity(partnerId)
                .method(PartnerEntity::getPartner)
                .invoke();
        return PartnerResponse.fromDomain(partner);
    }

    @Put("/{partnerId}")
    public HttpResponse update(String partnerId, UpdatePartnerRequest request) {
        componentClient.forEventSourcedEntity(partnerId)
                .method(PartnerEntity::update)
                .invoke(new UpdatePartnerCommand(
                        request.companyName(),
                        request.accountOwner(),
                        request.companyAddress(),
                        request.website(),
                        request.region()));
        return HttpResponses.ok();
    }

    @Put("/{partnerId}/compliance-status")
    public HttpResponse changeComplianceStatus(String partnerId, ComplianceStatusRequest request) {
        componentClient.forEventSourcedEntity(partnerId)
                .method(PartnerEntity::changeComplianceStatus)
                .invoke(new ChangeComplianceStatusCommand(
                        ComplianceStatus.valueOf(request.status())));
        return HttpResponses.ok();
    }

    @Put("/{partnerId}/allbound-status")
    public HttpResponse changeAllboundStatus(String partnerId, AllboundStatusRequest request) {
        componentClient.forEventSourcedEntity(partnerId)
                .method(PartnerEntity::changeAllboundStatus)
                .invoke(new ChangeAllboundStatusCommand(
                        AllboundStatus.valueOf(request.status())));
        return HttpResponses.ok();
    }

    @Put("/{partnerId}/active-status")
    public HttpResponse changeActiveStatus(String partnerId, ActiveStatusRequest request) {
        componentClient.forEventSourcedEntity(partnerId)
                .method(PartnerEntity::changeActiveStatus)
                .invoke(new ChangeActiveStatusCommand(request.active()));
        return HttpResponses.ok();
    }

    @Post("/{partnerId}/users")
    public HttpResponse addUser(String partnerId, AddUserRequest request) {
        componentClient.forEventSourcedEntity(partnerId)
                .method(PartnerEntity::addUser)
                .invoke(new AddUserCommand(
                        request.name(),
                        request.email(),
                        UserRole.valueOf(request.role())));
        return HttpResponses.ok();
    }

    @Delete("/{partnerId}/users/{email}")
    public HttpResponse removeUser(String partnerId, String email) {
        componentClient.forEventSourcedEntity(partnerId)
                .method(PartnerEntity::removeUser)
                .invoke(email);
        return HttpResponses.ok();
    }

    @Get("/")
    public PartnerEntries list() {
        var region = requestContext().queryParams().getString("region").orElse(null);
        var type = requestContext().queryParams().getString("type").orElse(null);
        var compliance = requestContext().queryParams().getString("compliance").orElse(null);
        var activeParam = requestContext().queryParams().getString("active").orElse(null);

        if (region != null) {
            return componentClient.forView()
                    .method(PartnersByFilterView::getByRegion)
                    .invoke(region);
        }
        if (type != null) {
            return componentClient.forView()
                    .method(PartnersByFilterView::getByType)
                    .invoke(type);
        }
        if (compliance != null) {
            return componentClient.forView()
                    .method(PartnersByFilterView::getByComplianceStatus)
                    .invoke(compliance);
        }
        if (activeParam != null) {
            return componentClient.forView()
                    .method(PartnersByFilterView::getByActive)
                    .invoke(Boolean.parseBoolean(activeParam));
        }

        return componentClient.forView()
                .method(PartnersByFilterView::getAll)
                .invoke();
    }
}
