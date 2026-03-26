package com.akka.partnerportal.api;

import akka.javasdk.testkit.TestKitSupport;
import com.akka.partnerportal.api.ContentEndpoint.*;
import com.akka.partnerportal.application.ContentByTagsView.ContentEntries;
import com.akka.partnerportal.domain.ContentItem;
import com.akka.partnerportal.domain.ContentTags;
import org.awaitility.Awaitility;
import org.junit.jupiter.api.Test;

import java.util.concurrent.TimeUnit;

import static org.assertj.core.api.Assertions.assertThat;

class ContentEndpointIntegrationTest extends TestKitSupport {

    private ContentTags sampleTags() {
        return new ContentTags("Data Sheet", "Architect", "Platform", "General", "Akka Platform", "Discovery");
    }

    @Test
    void shouldCreateAndGetContent() {
        var resp = httpClient.POST("/content/")
                .withRequestBody(new CreateContentRequest(
                        "Akka Overview", "Platform overview", "PDF",
                        "https://storage.example.com/overview.pdf", sampleTags(), true))
                .responseBodyAs(CreateContentResponse.class)
                .invoke();

        assertThat(resp.status().isSuccess()).isTrue();
        var contentId = resp.body().contentId();

        var getResp = httpClient.GET("/content/" + contentId)
                .responseBodyAs(ContentItem.class)
                .invoke();
        assertThat(getResp.body().title()).isEqualTo("Akka Overview");
        assertThat(getResp.body().featured()).isTrue();
    }

    @Test
    void shouldUpdateContent() {
        var createResp = httpClient.POST("/content/")
                .withRequestBody(new CreateContentRequest(
                        "Original Title", "Desc", "EXTERNAL_LINK",
                        "https://github.com/akka", sampleTags(), false))
                .responseBodyAs(CreateContentResponse.class)
                .invoke();
        var contentId = createResp.body().contentId();

        httpClient.PUT("/content/" + contentId)
                .withRequestBody(new UpdateContentRequest(
                        "Updated Title", "New Desc", "EXTERNAL_LINK",
                        "https://github.com/akka/updated", sampleTags(), true))
                .invoke();

        var getResp = httpClient.GET("/content/" + contentId)
                .responseBodyAs(ContentItem.class)
                .invoke();
        assertThat(getResp.body().title()).isEqualTo("Updated Title");
        assertThat(getResp.body().featured()).isTrue();
    }

    @Test
    void shouldDeleteContent() {
        var createResp = httpClient.POST("/content/")
                .withRequestBody(new CreateContentRequest(
                        "To Delete", "Desc", "PDF",
                        "https://storage.example.com/delete.pdf", sampleTags(), false))
                .responseBodyAs(CreateContentResponse.class)
                .invoke();
        var contentId = createResp.body().contentId();

        var deleteResp = httpClient.DELETE("/content/" + contentId).invoke();
        assertThat(deleteResp.status().isSuccess()).isTrue();
    }

    @Test
    void shouldListAndFilterContent() {
        httpClient.POST("/content/")
                .withRequestBody(new CreateContentRequest(
                        "AI Content", "AI stuff", "PDF",
                        "https://storage.example.com/ai.pdf",
                        new ContentTags("Training Material", "Architect", "AI/ML", "Healthcare", "Akka", "Discovery"),
                        false))
                .invoke();

        httpClient.POST("/content/")
                .withRequestBody(new CreateContentRequest(
                        "Finance Content", "Finance stuff", "SLIDE_DECK",
                        "https://storage.example.com/finance.pdf",
                        new ContentTags("Case Study", "Marketing", "Platform", "Financial Services", "Akka", "Proposal"),
                        true))
                .invoke();

        Awaitility.await()
                .atMost(10, TimeUnit.SECONDS)
                .untilAsserted(() -> {
                    var allResp = httpClient.GET("/content/")
                            .responseBodyAs(ContentEntries.class)
                            .invoke();
                    assertThat(allResp.body().items().size()).isGreaterThanOrEqualTo(2);
                });

        Awaitility.await()
                .atMost(10, TimeUnit.SECONDS)
                .untilAsserted(() -> {
                    var filtered = httpClient.GET("/content/?audience=Architect")
                            .responseBodyAs(ContentEntries.class)
                            .invoke();
                    assertThat(filtered.body().items()).isNotEmpty();
                    assertThat(filtered.body().items())
                            .allMatch(i -> "Architect".equals(i.tagAudience()));
                });
    }

    @Test
    void shouldGetFeaturedContent() {
        httpClient.POST("/content/")
                .withRequestBody(new CreateContentRequest(
                        "Featured Item", "Desc", "PDF",
                        "https://storage.example.com/featured.pdf", sampleTags(), true))
                .invoke();

        Awaitility.await()
                .atMost(10, TimeUnit.SECONDS)
                .untilAsserted(() -> {
                    var resp = httpClient.GET("/content/featured")
                            .responseBodyAs(ContentEntries.class)
                            .invoke();
                    assertThat(resp.body().items()).isNotEmpty();
                    assertThat(resp.body().items()).allMatch(i -> i.featured());
                });
    }

    @Test
    void shouldSearchContent() {
        httpClient.POST("/content/")
                .withRequestBody(new CreateContentRequest(
                        "Searchable Akka Guide", "Comprehensive guide", "PDF",
                        "https://storage.example.com/guide.pdf", sampleTags(), false))
                .invoke();

        Awaitility.await()
                .atMost(10, TimeUnit.SECONDS)
                .untilAsserted(() -> {
                    var resp = httpClient.GET("/content/search?q=Searchable")
                            .responseBodyAs(ContentEntries.class)
                            .invoke();
                    assertThat(resp.body().items()).isNotEmpty();
                    assertThat(resp.body().items())
                            .anyMatch(i -> i.title().contains("Searchable"));
                });
    }
}
