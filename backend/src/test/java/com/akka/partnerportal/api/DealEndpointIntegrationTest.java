package com.akka.partnerportal.api;

import akka.javasdk.testkit.TestKitSupport;
import com.akka.partnerportal.api.DealEndpoint.*;
import com.akka.partnerportal.api.PartnerEndpoint.CreatePartnerRequest;
import com.akka.partnerportal.api.PartnerEndpoint.CreatePartnerResponse;
import org.awaitility.Awaitility;
import org.junit.jupiter.api.Test;

import java.util.concurrent.TimeUnit;

import static org.assertj.core.api.Assertions.assertThat;

class DealEndpointIntegrationTest extends TestKitSupport {

    private String createPartner(String name) {
        var resp = httpClient.POST("/partners/")
                .withRequestBody(new CreatePartnerRequest(
                        name, "Owner", "Addr", "https://test.com",
                        "CONSULTING", "APAC-South"))
                .responseBodyAs(CreatePartnerResponse.class)
                .invoke();
        return resp.body().partnerId();
    }

    @Test
    void shouldRegisterAndGetDeal() {
        var partnerId = createPartner("DealTestPartner1");

        var regResp = httpClient.POST("/deals/")
                .withRequestBody(new RegisterDealRequest(
                        "BigCorp - Migration", partnerId,
                        "BigCorp", "Cloud Migration", 50000000L,
                        "2026-09-30", "New Business", "John",
                        "Enterprise", "notes"))
                .responseBodyAs(RegisterDealResponse.class)
                .invoke();

        assertThat(regResp.status().isSuccess()).isTrue();
        var dealId = regResp.body().dealId();
        assertThat(dealId).isNotEmpty();

        var getResp = httpClient.GET("/deals/" + dealId)
                .responseBodyAs(DealResponse.class)
                .invoke();

        assertThat(getResp.body().customerName()).isEqualTo("BigCorp");
        assertThat(getResp.body().stage()).isEqualTo("SUBMITTED");
        assertThat(getResp.body().estimatedValue()).isEqualTo(50000000L);
    }

    @Test
    void shouldEnforceExclusivity() {
        var partner1 = createPartner("ExclPartner1");
        var partner2 = createPartner("ExclPartner2");

        // First registration succeeds
        var resp1 = httpClient.POST("/deals/")
                .withRequestBody(new RegisterDealRequest(
                        "Deal1", partner1,
                        "UniqueCustomer", "UniqueProject", 100000L,
                        "2026-12-31", "New", "John", "Grp", ""))
                .responseBodyAs(RegisterDealResponse.class)
                .invoke();
        assertThat(resp1.status().isSuccess()).isTrue();

        // Second registration by different partner for same customer+project fails
        var resp2 = httpClient.POST("/deals/")
                .withRequestBody(new RegisterDealRequest(
                        "Deal2", partner2,
                        "UniqueCustomer", "UniqueProject", 200000L,
                        "2026-12-31", "New", "Jane", "Grp", ""))
                .invoke();
        assertThat(resp2.status().intValue()).isEqualTo(409);
    }

    @Test
    void shouldAdvanceDealThroughPipeline() {
        var partnerId = createPartner("PipelinePartner");

        var regResp = httpClient.POST("/deals/")
                .withRequestBody(new RegisterDealRequest(
                        "Pipeline Deal", partnerId,
                        "PipelineCorp", "PipelineProj", 300000L,
                        "2026-12-31", "New", "John", "Grp", ""))
                .responseBodyAs(RegisterDealResponse.class)
                .invoke();
        var dealId = regResp.body().dealId();

        // Advance through all stages
        httpClient.PUT("/deals/" + dealId + "/advance")
                .withRequestBody(new AdvanceStageRequest("PARTNER_MANAGER_REVIEW"))
                .invoke();
        httpClient.PUT("/deals/" + dealId + "/advance")
                .withRequestBody(new AdvanceStageRequest("PARTNER_MANAGER_APPROVED"))
                .invoke();
        httpClient.PUT("/deals/" + dealId + "/advance")
                .withRequestBody(new AdvanceStageRequest("CRO_REVIEW"))
                .invoke();
        httpClient.PUT("/deals/" + dealId + "/advance")
                .withRequestBody(new AdvanceStageRequest("APPROVED"))
                .invoke();

        var getResp = httpClient.GET("/deals/" + dealId)
                .responseBodyAs(DealResponse.class)
                .invoke();
        assertThat(getResp.body().stage()).isEqualTo("APPROVED");

        // Close as Won
        httpClient.PUT("/deals/" + dealId + "/close")
                .withRequestBody(new CloseDealRequest("WON"))
                .invoke();

        var finalResp = httpClient.GET("/deals/" + dealId)
                .responseBodyAs(DealResponse.class)
                .invoke();
        assertThat(finalResp.body().stage()).isEqualTo("WON");
    }

    @Test
    void shouldRejectInvalidTransition() {
        var partnerId = createPartner("InvalidTransPartner");

        var regResp = httpClient.POST("/deals/")
                .withRequestBody(new RegisterDealRequest(
                        "Invalid Trans Deal", partnerId,
                        "TransCorp", "TransProj", 100000L,
                        "2026-12-31", "New", "John", "Grp", ""))
                .responseBodyAs(RegisterDealResponse.class)
                .invoke();
        var dealId = regResp.body().dealId();

        // Try to skip to APPROVED from SUBMITTED
        var resp = httpClient.PUT("/deals/" + dealId + "/advance")
                .withRequestBody(new AdvanceStageRequest("APPROVED"))
                .invoke();
        assertThat(resp.status().isSuccess()).isFalse();
    }

    @Test
    void shouldListDealsWithMetrics() {
        var partnerId = createPartner("ListDealsPartner");

        httpClient.POST("/deals/")
                .withRequestBody(new RegisterDealRequest(
                        "List Deal 1", partnerId,
                        "ListCorp1", "ListProj1", 100000L,
                        "2026-12-31", "New", "John", "Grp", ""))
                .invoke();

        httpClient.POST("/deals/")
                .withRequestBody(new RegisterDealRequest(
                        "List Deal 2", partnerId,
                        "ListCorp2", "ListProj2", 200000L,
                        "2026-12-31", "New", "Jane", "Grp", ""))
                .invoke();

        Awaitility.await()
                .atMost(10, TimeUnit.SECONDS)
                .untilAsserted(() -> {
                    var listResp = httpClient.GET("/deals/?partnerId=" + partnerId)
                            .responseBodyAs(DealListResponse.class)
                            .invoke();
                    assertThat(listResp.body().deals().size()).isGreaterThanOrEqualTo(2);
                    assertThat(listResp.body().metrics().totalDeals()).isGreaterThanOrEqualTo(2);
                    assertThat(listResp.body().metrics().totalValue()).isGreaterThanOrEqualTo(300000L);
                });
    }
}
