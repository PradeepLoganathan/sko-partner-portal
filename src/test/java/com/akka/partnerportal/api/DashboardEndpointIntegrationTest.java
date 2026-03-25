package com.akka.partnerportal.api;

import akka.javasdk.testkit.TestKitSupport;
import com.akka.partnerportal.api.DashboardEndpoint.*;
import com.akka.partnerportal.api.DealEndpoint.RegisterDealRequest;
import com.akka.partnerportal.api.DealEndpoint.RegisterDealResponse;
import com.akka.partnerportal.api.DealEndpoint.AdvanceStageRequest;
import com.akka.partnerportal.api.PartnerEndpoint.CreatePartnerRequest;
import com.akka.partnerportal.api.PartnerEndpoint.CreatePartnerResponse;
import org.awaitility.Awaitility;
import org.junit.jupiter.api.Test;

import java.util.concurrent.TimeUnit;

import static org.assertj.core.api.Assertions.assertThat;

class DashboardEndpointIntegrationTest extends TestKitSupport {

    private String createPartner(String name, String type) {
        return httpClient.POST("/partners/")
                .withRequestBody(new CreatePartnerRequest(
                        name, "Owner", "Addr", "https://test.com", type, "APAC-South"))
                .responseBodyAs(CreatePartnerResponse.class)
                .invoke().body().partnerId();
    }

    private String registerDeal(String partnerId, String customer, String project, long value) {
        return httpClient.POST("/deals/")
                .withRequestBody(new RegisterDealRequest(
                        customer + " - " + project, partnerId, customer, project,
                        value, "2026-12-31", "New", "John", "Grp", ""))
                .responseBodyAs(RegisterDealResponse.class)
                .invoke().body().dealId();
    }

    @Test
    void shouldReturnPartnerDashboard() {
        var partnerId = createPartner("DashPartner1", "CONSULTING");
        registerDeal(partnerId, "Dash1Corp", "Dash1Proj", 100000L);
        registerDeal(partnerId, "Dash2Corp", "Dash2Proj", 200000L);

        Awaitility.await()
                .atMost(10, TimeUnit.SECONDS)
                .untilAsserted(() -> {
                    var resp = httpClient.GET("/dashboard/partner/" + partnerId)
                            .responseBodyAs(PartnerDashboardResponse.class)
                            .invoke();
                    assertThat(resp.body().partner().companyName()).isEqualTo("DashPartner1");
                    assertThat(resp.body().dealSummary().submitted()).isGreaterThanOrEqualTo(2);
                    assertThat(resp.body().dealSummary().totalActive()).isGreaterThanOrEqualTo(2);
                    assertThat(resp.body().dealSummary().totalValue()).isGreaterThanOrEqualTo(300000L);
                });
    }

    @Test
    void shouldReturnAdminDashboard() {
        createPartner("AdminDash1", "CONSULTING");
        createPartner("AdminDash2", "ISV");
        var partnerId = createPartner("AdminDash3", "RESELLER");
        registerDeal(partnerId, "AdminCorp", "AdminProj", 500000L);

        Awaitility.await()
                .atMost(10, TimeUnit.SECONDS)
                .untilAsserted(() -> {
                    var resp = httpClient.GET("/dashboard/admin")
                            .responseBodyAs(AdminDashboardResponse.class)
                            .invoke();
                    assertThat(resp.body().partnerCounts().consulting()).isGreaterThanOrEqualTo(1);
                    assertThat(resp.body().partnerCounts().isv()).isGreaterThanOrEqualTo(1);
                    assertThat(resp.body().partnerCounts().reseller()).isGreaterThanOrEqualTo(1);
                    assertThat(resp.body().dealMetrics().totalActive()).isGreaterThanOrEqualTo(1);
                });
    }
}
