package com.akka.partnerportal.api;

import akka.javasdk.testkit.TestKitSupport;
import com.akka.partnerportal.api.QuickLinkEndpoint.*;
import com.akka.partnerportal.application.QuickLinksView.QuickLinkEntries;
import org.awaitility.Awaitility;
import org.junit.jupiter.api.Test;

import java.util.concurrent.TimeUnit;

import static org.assertj.core.api.Assertions.assertThat;

class QuickLinkEndpointIntegrationTest extends TestKitSupport {

    @Test
    void shouldCreateAndListQuickLinks() {
        var resp = httpClient.POST("/quick-links/")
                .withRequestBody(new CreateQuickLinkRequest("Deal Registration", "/deals/register", 1))
                .responseBodyAs(CreateQuickLinkResponse.class)
                .invoke();

        assertThat(resp.status().isSuccess()).isTrue();
        assertThat(resp.body().linkId()).isNotEmpty();

        httpClient.POST("/quick-links/")
                .withRequestBody(new CreateQuickLinkRequest("Documentation", "/docs", 2))
                .invoke();

        Awaitility.await()
                .atMost(10, TimeUnit.SECONDS)
                .untilAsserted(() -> {
                    var listResp = httpClient.GET("/quick-links/")
                            .responseBodyAs(QuickLinkEntries.class)
                            .invoke();
                    assertThat(listResp.body().links().size()).isGreaterThanOrEqualTo(2);
                });
    }

    @Test
    void shouldUpdateQuickLink() {
        var createResp = httpClient.POST("/quick-links/")
                .withRequestBody(new CreateQuickLinkRequest("Old Title", "/old", 1))
                .responseBodyAs(CreateQuickLinkResponse.class)
                .invoke();
        var linkId = createResp.body().linkId();

        httpClient.PUT("/quick-links/" + linkId)
                .withRequestBody(new UpdateQuickLinkRequest("New Title", "/new", 5, true))
                .invoke();

        Awaitility.await()
                .atMost(10, TimeUnit.SECONDS)
                .untilAsserted(() -> {
                    var listResp = httpClient.GET("/quick-links/")
                            .responseBodyAs(QuickLinkEntries.class)
                            .invoke();
                    assertThat(listResp.body().links())
                            .anyMatch(l -> l.title().equals("New Title") && l.displayOrder() == 5);
                });
    }

    @Test
    void shouldDeleteQuickLink() {
        var createResp = httpClient.POST("/quick-links/")
                .withRequestBody(new CreateQuickLinkRequest("To Delete", "/delete", 99))
                .responseBodyAs(CreateQuickLinkResponse.class)
                .invoke();
        var linkId = createResp.body().linkId();

        var deleteResp = httpClient.DELETE("/quick-links/" + linkId).invoke();
        assertThat(deleteResp.status().isSuccess()).isTrue();
    }
}
