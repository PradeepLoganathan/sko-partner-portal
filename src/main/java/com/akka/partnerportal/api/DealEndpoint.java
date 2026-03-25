package com.akka.partnerportal.api;

import akka.http.javadsl.model.HttpResponse;
import akka.javasdk.annotations.Acl;
import akka.javasdk.annotations.http.*;
import akka.javasdk.client.ComponentClient;
import akka.javasdk.http.AbstractHttpEndpoint;
import akka.http.javadsl.model.StatusCodes;
import akka.javasdk.http.HttpException;
import akka.javasdk.http.HttpResponses;
import com.akka.partnerportal.application.DealEntity;
import com.akka.partnerportal.application.DealEntity.*;
import com.akka.partnerportal.application.DealExclusivityEntity;
import com.akka.partnerportal.application.DealExclusivityEntity.ClaimRequest;
import com.akka.partnerportal.application.DealsByPartnerView;
import com.akka.partnerportal.application.DealsByPartnerView.DealEntries;
import com.akka.partnerportal.application.DealsByPartnerView.DealEntry;
import com.akka.partnerportal.domain.Deal;
import com.akka.partnerportal.domain.DealExclusivity;
import com.akka.partnerportal.domain.DealStage;

import java.util.List;
import java.util.UUID;

@HttpEndpoint("/deals")
@Acl(allow = @Acl.Matcher(principal = Acl.Principal.ALL))
public class DealEndpoint extends AbstractHttpEndpoint {

    private final ComponentClient componentClient;

    public DealEndpoint(ComponentClient componentClient) {
        this.componentClient = componentClient;
    }

    // --- Request/Response types ---

    public record RegisterDealRequest(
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

    public record RegisterDealResponse(String dealId) {}

    public record AdvanceStageRequest(String toStage) {}

    public record CloseDealRequest(String outcome) {}

    public record DealResponse(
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
            String stage,
            String notes,
            java.time.Instant submissionDate,
            java.time.Instant lastUpdatedDate) {

        static DealResponse fromDomain(Deal deal) {
            return new DealResponse(
                    deal.dealId(), deal.dealName(), deal.partnerId(),
                    deal.customerName(), deal.projectName(), deal.estimatedValue(),
                    deal.closeDate(), deal.registrationType(), deal.partnerContact(),
                    deal.group(), deal.stage().name(), deal.notes(),
                    deal.submissionDate(), deal.lastUpdatedDate());
        }
    }

    public record DealMetrics(int totalDeals, long averageDealSize, long totalValue) {}

    public record DealListResponse(List<DealEntry> deals, DealMetrics metrics) {}

    // --- Endpoints ---

    @Post("/")
    public HttpResponse register(RegisterDealRequest request) {
        if (JwtHelper.isImpersonating(requestContext())) {
            throw HttpException.forbidden("Write operations are blocked during impersonation");
        }
        var exclusivityKey = DealExclusivity.normalizeKey(request.customerName(), request.projectName());
        var dealId = UUID.randomUUID().toString();

        var claimResult = componentClient.forKeyValueEntity(exclusivityKey)
                .method(DealExclusivityEntity::claim)
                .invoke(new ClaimRequest(request.partnerId(), dealId));

        if (!claimResult.success()) {
            throw HttpException.error(StatusCodes.CONFLICT, claimResult.message());
        }

        componentClient.forEventSourcedEntity(dealId)
                .method(DealEntity::register)
                .invoke(new RegisterDealCommand(
                        request.dealName(),
                        request.partnerId(),
                        request.customerName(),
                        request.projectName(),
                        request.estimatedValue(),
                        request.closeDate(),
                        request.registrationType(),
                        request.partnerContact(),
                        request.group(),
                        request.notes()));

        return HttpResponses.created(new RegisterDealResponse(dealId));
    }

    @Get("/{dealId}")
    public DealResponse get(String dealId) {
        var deal = componentClient.forEventSourcedEntity(dealId)
                .method(DealEntity::getDeal)
                .invoke();
        return DealResponse.fromDomain(deal);
    }

    @Put("/{dealId}/advance")
    public HttpResponse advanceStage(String dealId, AdvanceStageRequest request) {
        if (JwtHelper.isImpersonating(requestContext())) {
            throw HttpException.forbidden("Write operations are blocked during impersonation");
        }
        componentClient.forEventSourcedEntity(dealId)
                .method(DealEntity::advanceStage)
                .invoke(new AdvanceStageCommand(DealStage.valueOf(request.toStage())));
        return HttpResponses.ok();
    }

    @Put("/{dealId}/close")
    public HttpResponse closeDeal(String dealId, CloseDealRequest request) {
        if (JwtHelper.isImpersonating(requestContext())) {
            throw HttpException.forbidden("Write operations are blocked during impersonation");
        }
        componentClient.forEventSourcedEntity(dealId)
                .method(DealEntity::closeDeal)
                .invoke(new CloseDealCommand(request.outcome()));
        return HttpResponses.ok();
    }

    @Get("/")
    public DealListResponse list() {
        var partnerId = requestContext().queryParams().getString("partnerId").orElse(null);
        var stage = requestContext().queryParams().getString("stage").orElse(null);

        DealEntries entries;
        if (partnerId != null && stage != null) {
            entries = componentClient.forView()
                    .method(DealsByPartnerView::getByPartnerAndStage)
                    .invoke(new DealsByPartnerView.PartnerStageFilter(partnerId, stage));
        } else if (partnerId != null) {
            entries = componentClient.forView()
                    .method(DealsByPartnerView::getByPartner)
                    .invoke(partnerId);
        } else if (stage != null) {
            entries = componentClient.forView()
                    .method(DealsByPartnerView::getByStage)
                    .invoke(stage);
        } else {
            entries = componentClient.forView()
                    .method(DealsByPartnerView::getAll)
                    .invoke();
        }

        var deals = entries.deals();
        var totalDeals = deals.size();
        var totalValue = deals.stream().mapToLong(DealEntry::estimatedValue).sum();
        var avgDealSize = totalDeals > 0 ? totalValue / totalDeals : 0L;

        return new DealListResponse(deals, new DealMetrics(totalDeals, avgDealSize, totalValue));
    }
}
