package com.akka.partnerportal.api;

import akka.javasdk.testkit.TestKit;
import akka.javasdk.testkit.TestKitSupport;
import com.akka.partnerportal.api.PartnerEndpoint.*;
import com.akka.partnerportal.application.PartnersByFilterView.PartnerEntries;
import com.akka.partnerportal.domain.PartnerUser;
import org.awaitility.Awaitility;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.concurrent.TimeUnit;

import static org.assertj.core.api.Assertions.assertThat;

class PartnerEndpointIntegrationTest extends TestKitSupport {

    @Test
    void shouldCreateAndGetPartner() {
        var createResponse = httpClient.POST("/partners/")
                .withRequestBody(new CreatePartnerRequest(
                        "Acme Consulting", "Jane Doe", "123 Main St",
                        "https://acme.com", "CONSULTING", "APAC-South"))
                .responseBodyAs(CreatePartnerResponse.class)
                .invoke();

        assertThat(createResponse.status().isSuccess()).isTrue();
        var partnerId = createResponse.body().partnerId();
        assertThat(partnerId).isNotEmpty();

        var getResponse = httpClient.GET("/partners/" + partnerId)
                .responseBodyAs(PartnerResponse.class)
                .invoke();

        assertThat(getResponse.status().isSuccess()).isTrue();
        assertThat(getResponse.body().companyName()).isEqualTo("Acme Consulting");
        assertThat(getResponse.body().partnerType()).isEqualTo("CONSULTING");
        assertThat(getResponse.body().region()).isEqualTo("APAC-South");
        assertThat(getResponse.body().active()).isTrue();
        assertThat(getResponse.body().complianceStatus()).isEqualTo("COMPLIANT");
    }

    @Test
    void shouldUpdatePartner() {
        var createResp = httpClient.POST("/partners/")
                .withRequestBody(new CreatePartnerRequest(
                        "Acme", "Jane", "123 St", "https://acme.com",
                        "ISV", "EMEA"))
                .responseBodyAs(CreatePartnerResponse.class)
                .invoke();
        var partnerId = createResp.body().partnerId();

        var updateResp = httpClient.PUT("/partners/" + partnerId)
                .withRequestBody(new UpdatePartnerRequest(
                        "Acme Updated", "New Owner", "456 St",
                        "https://new.com", "APAC-South"))
                .invoke();

        assertThat(updateResp.status().isSuccess()).isTrue();

        var getResp = httpClient.GET("/partners/" + partnerId)
                .responseBodyAs(PartnerResponse.class)
                .invoke();
        assertThat(getResp.body().companyName()).isEqualTo("Acme Updated");
        assertThat(getResp.body().region()).isEqualTo("APAC-South");
    }

    @Test
    void shouldChangeComplianceStatus() {
        var createResp = httpClient.POST("/partners/")
                .withRequestBody(new CreatePartnerRequest(
                        "TestCo", "Owner", "Addr", "https://test.com",
                        "RESELLER", "APAC-South"))
                .responseBodyAs(CreatePartnerResponse.class)
                .invoke();
        var partnerId = createResp.body().partnerId();

        httpClient.PUT("/partners/" + partnerId + "/compliance-status")
                .withRequestBody(new ComplianceStatusRequest("EXPIRED"))
                .invoke();

        var getResp = httpClient.GET("/partners/" + partnerId)
                .responseBodyAs(PartnerResponse.class)
                .invoke();
        assertThat(getResp.body().complianceStatus()).isEqualTo("EXPIRED");
    }

    @Test
    void shouldAddAndRemoveUser() {
        var createResp = httpClient.POST("/partners/")
                .withRequestBody(new CreatePartnerRequest(
                        "UserTestCo", "Owner", "Addr", "https://test.com",
                        "CONSULTING", "EMEA"))
                .responseBodyAs(CreatePartnerResponse.class)
                .invoke();
        var partnerId = createResp.body().partnerId();

        httpClient.POST("/partners/" + partnerId + "/users")
                .withRequestBody(new AddUserRequest("John Smith", "john@test.com", "ENGINEER"))
                .invoke();

        var getResp = httpClient.GET("/partners/" + partnerId)
                .responseBodyAs(PartnerResponse.class)
                .invoke();
        assertThat(getResp.body().users()).hasSize(1);
        assertThat(getResp.body().users().getFirst().email()).isEqualTo("john@test.com");

        httpClient.DELETE("/partners/" + partnerId + "/users/john@test.com")
                .invoke();

        var getResp2 = httpClient.GET("/partners/" + partnerId)
                .responseBodyAs(PartnerResponse.class)
                .invoke();
        assertThat(getResp2.body().users()).isEmpty();
    }

    @Test
    void shouldListPartners() {
        httpClient.POST("/partners/")
                .withRequestBody(new CreatePartnerRequest(
                        "ListPartner1", "Owner1", "Addr1", "https://p1.com",
                        "CONSULTING", "APAC-South"))
                .invoke();

        httpClient.POST("/partners/")
                .withRequestBody(new CreatePartnerRequest(
                        "ListPartner2", "Owner2", "Addr2", "https://p2.com",
                        "ISV", "EMEA"))
                .invoke();

        Awaitility.await()
                .atMost(10, TimeUnit.SECONDS)
                .untilAsserted(() -> {
                    var listResp = httpClient.GET("/partners/")
                            .responseBodyAs(PartnerEntries.class)
                            .invoke();
                    assertThat(listResp.body().partners().size()).isGreaterThanOrEqualTo(2);
                });
    }

    @Test
    void shouldFilterPartnersByRegion() {
        httpClient.POST("/partners/")
                .withRequestBody(new CreatePartnerRequest(
                        "FilterPartner", "Owner", "Addr", "https://fp.com",
                        "CONSULTING", "FILTER-REGION"))
                .invoke();

        Awaitility.await()
                .atMost(10, TimeUnit.SECONDS)
                .untilAsserted(() -> {
                    var filterResp = httpClient.GET("/partners/?region=FILTER-REGION")
                            .responseBodyAs(PartnerEntries.class)
                            .invoke();
                    assertThat(filterResp.body().partners()).isNotEmpty();
                    assertThat(filterResp.body().partners())
                            .allMatch(p -> p.region().equals("FILTER-REGION"));
                });
    }
}
