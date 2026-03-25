package com.akka.partnerportal.api;

import akka.javasdk.annotations.Acl;
import akka.javasdk.annotations.http.Get;
import akka.javasdk.annotations.http.HttpEndpoint;
import akka.javasdk.client.ComponentClient;
import akka.javasdk.http.AbstractHttpEndpoint;
import com.akka.partnerportal.application.AdminDashboardView;
import com.akka.partnerportal.application.AdminDashboardView.DealMetricsEntry;
import com.akka.partnerportal.application.DealsByPartnerView;
import com.akka.partnerportal.application.DealsByPartnerView.DealEntry;
import com.akka.partnerportal.application.PartnerEntity;
import com.akka.partnerportal.application.PartnersByFilterView;
import com.akka.partnerportal.domain.Partner;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@HttpEndpoint("/dashboard")
@Acl(allow = @Acl.Matcher(principal = Acl.Principal.ALL))
public class DashboardEndpoint extends AbstractHttpEndpoint {

    private final ComponentClient componentClient;

    public DashboardEndpoint(ComponentClient componentClient) {
        this.componentClient = componentClient;
    }

    // --- Response types ---

    public record PartnerInfo(String companyName, String complianceStatus, boolean active, String region) {}

    public record DealSummary(
            int submitted,
            int partnerManagerReview,
            int partnerManagerApproved,
            int croReview,
            int approved,
            int won,
            int lost,
            int totalActive,
            long totalValue) {}

    public record PartnerDashboardResponse(PartnerInfo partner, DealSummary dealSummary) {}

    public record PartnerCounts(int consulting, int isv, int reseller) {}

    public record DealMetrics(int totalActive, long averageDealSize, long totalValue) {}

    public record AdminDashboardResponse(PartnerCounts partnerCounts, DealMetrics dealMetrics) {}

    // --- Endpoints ---

    @Get("/partner/{partnerId}")
    public PartnerDashboardResponse partnerDashboard(String partnerId) {
        // Support impersonation: if impersonate header is set, use that partner ID
        var effectivePartnerId = JwtHelper.getImpersonatePartnerId(requestContext())
                .orElse(partnerId);
        var partner = componentClient.forEventSourcedEntity(effectivePartnerId)
                .method(PartnerEntity::getPartner)
                .invoke();

        var partnerInfo = new PartnerInfo(
                partner.companyName(),
                partner.complianceStatus().name(),
                partner.active(),
                partner.region());

        var deals = componentClient.forView()
                .method(DealsByPartnerView::getByPartner)
                .invoke(effectivePartnerId);

        var dealSummary = buildDealSummary(deals.deals());
        return new PartnerDashboardResponse(partnerInfo, dealSummary);
    }

    @Get("/admin")
    public AdminDashboardResponse adminDashboard() {
        var partners = componentClient.forView()
                .method(PartnersByFilterView::getAll)
                .invoke();

        var partnersByType = partners.partners().stream()
                .collect(Collectors.groupingBy(p -> p.partnerType(), Collectors.counting()));

        var partnerCounts = new PartnerCounts(
                partnersByType.getOrDefault("CONSULTING", 0L).intValue(),
                partnersByType.getOrDefault("ISV", 0L).intValue(),
                partnersByType.getOrDefault("RESELLER", 0L).intValue());

        var allDeals = componentClient.forView()
                .method(AdminDashboardView::getAll)
                .invoke();

        var activeDeals = allDeals.entries().stream()
                .filter(e -> !"WON".equals(e.stage()) && !"LOST".equals(e.stage()))
                .toList();

        var totalActive = activeDeals.size();
        var totalValue = activeDeals.stream().mapToLong(DealMetricsEntry::estimatedValue).sum();
        var avgDealSize = totalActive > 0 ? totalValue / totalActive : 0L;

        return new AdminDashboardResponse(
                partnerCounts,
                new DealMetrics(totalActive, avgDealSize, totalValue));
    }

    private DealSummary buildDealSummary(List<DealEntry> deals) {
        var byStage = deals.stream()
                .collect(Collectors.groupingBy(DealEntry::stage, Collectors.counting()));

        int submitted = byStage.getOrDefault("SUBMITTED", 0L).intValue();
        int pmReview = byStage.getOrDefault("PARTNER_MANAGER_REVIEW", 0L).intValue();
        int pmApproved = byStage.getOrDefault("PARTNER_MANAGER_APPROVED", 0L).intValue();
        int croReview = byStage.getOrDefault("CRO_REVIEW", 0L).intValue();
        int approved = byStage.getOrDefault("APPROVED", 0L).intValue();
        int won = byStage.getOrDefault("WON", 0L).intValue();
        int lost = byStage.getOrDefault("LOST", 0L).intValue();
        int totalActive = submitted + pmReview + pmApproved + croReview + approved;
        long totalValue = deals.stream()
                .filter(d -> !"WON".equals(d.stage()) && !"LOST".equals(d.stage()))
                .mapToLong(DealEntry::estimatedValue).sum();

        return new DealSummary(submitted, pmReview, pmApproved, croReview, approved, won, lost,
                totalActive, totalValue);
    }
}
