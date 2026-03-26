package com.akka.partnerportal.application;

import akka.Done;
import akka.javasdk.testkit.KeyValueEntityTestKit;
import com.akka.partnerportal.domain.ContentItem;
import com.akka.partnerportal.domain.ContentTags;
import com.akka.partnerportal.domain.ContentType;
import org.junit.jupiter.api.Test;

import java.time.Instant;

import static org.assertj.core.api.Assertions.assertThat;

class ContentItemEntityTest {

    private ContentItem sampleItem() {
        return new ContentItem("content-1", "Akka Overview", "Platform overview",
                ContentType.PDF, "https://storage.example.com/overview.pdf",
                new ContentTags("Data Sheet", "Architect", "Platform", "General", "Akka Platform", "Discovery"),
                true, Instant.now());
    }

    @Test
    void shouldCreateContentItem() {
        var testKit = KeyValueEntityTestKit.of("content-1", ContentItemEntity::new);
        var result = testKit.method(ContentItemEntity::create).invoke(sampleItem());
        assertThat(result.isReply()).isTrue();
        assertThat(testKit.getState().title()).isEqualTo("Akka Overview");
        assertThat(testKit.getState().featured()).isTrue();
    }

    @Test
    void shouldRejectDuplicateCreate() {
        var testKit = KeyValueEntityTestKit.of("content-1", ContentItemEntity::new);
        testKit.method(ContentItemEntity::create).invoke(sampleItem());
        var result = testKit.method(ContentItemEntity::create).invoke(sampleItem());
        assertThat(result.isError()).isTrue();
    }

    @Test
    void shouldRejectCreateWithEmptyTitle() {
        var testKit = KeyValueEntityTestKit.of("content-1", ContentItemEntity::new);
        var item = sampleItem().withTitle("");
        var result = testKit.method(ContentItemEntity::create).invoke(item);
        assertThat(result.isError()).isTrue();
        assertThat(result.getError()).contains("Title is required");
    }

    @Test
    void shouldUpdateContentItem() {
        var testKit = KeyValueEntityTestKit.of("content-1", ContentItemEntity::new);
        testKit.method(ContentItemEntity::create).invoke(sampleItem());

        var updated = sampleItem().withTitle("Updated Title").withFeatured(false);
        var result = testKit.method(ContentItemEntity::update).invoke(updated);

        assertThat(result.isReply()).isTrue();
        assertThat(testKit.getState().title()).isEqualTo("Updated Title");
        assertThat(testKit.getState().featured()).isFalse();
    }

    @Test
    void shouldDeleteContentItem() {
        var testKit = KeyValueEntityTestKit.of("content-1", ContentItemEntity::new);
        testKit.method(ContentItemEntity::create).invoke(sampleItem());

        var result = testKit.method(ContentItemEntity::delete).invoke();
        assertThat(result.isReply()).isTrue();
    }

    @Test
    void shouldGetContentItem() {
        var testKit = KeyValueEntityTestKit.of("content-1", ContentItemEntity::new);
        testKit.method(ContentItemEntity::create).invoke(sampleItem());

        var result = testKit.method(ContentItemEntity::get).invoke();
        assertThat(result.isReply()).isTrue();
        assertThat(result.getReply().title()).isEqualTo("Akka Overview");
    }

    @Test
    void shouldRejectGetOnNonExistent() {
        var testKit = KeyValueEntityTestKit.of("content-1", ContentItemEntity::new);
        var result = testKit.method(ContentItemEntity::get).invoke();
        assertThat(result.isError()).isTrue();
    }
}
