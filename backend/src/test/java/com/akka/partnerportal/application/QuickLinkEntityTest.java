package com.akka.partnerportal.application;

import akka.Done;
import akka.javasdk.testkit.KeyValueEntityTestKit;
import com.akka.partnerportal.domain.QuickLink;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class QuickLinkEntityTest {

    private QuickLink sampleLink() {
        return new QuickLink("link-1", "Deal Registration", "/deals/register", 1, true);
    }

    @Test
    void shouldCreateQuickLink() {
        var testKit = KeyValueEntityTestKit.of("link-1", QuickLinkEntity::new);
        var result = testKit.method(QuickLinkEntity::create).invoke(sampleLink());
        assertThat(result.isReply()).isTrue();
        assertThat(testKit.getState().title()).isEqualTo("Deal Registration");
    }

    @Test
    void shouldRejectDuplicateCreate() {
        var testKit = KeyValueEntityTestKit.of("link-1", QuickLinkEntity::new);
        testKit.method(QuickLinkEntity::create).invoke(sampleLink());
        var result = testKit.method(QuickLinkEntity::create).invoke(sampleLink());
        assertThat(result.isError()).isTrue();
    }

    @Test
    void shouldRejectCreateWithEmptyTitle() {
        var testKit = KeyValueEntityTestKit.of("link-1", QuickLinkEntity::new);
        var link = sampleLink().withTitle("");
        var result = testKit.method(QuickLinkEntity::create).invoke(link);
        assertThat(result.isError()).isTrue();
    }

    @Test
    void shouldUpdateQuickLink() {
        var testKit = KeyValueEntityTestKit.of("link-1", QuickLinkEntity::new);
        testKit.method(QuickLinkEntity::create).invoke(sampleLink());

        var updated = sampleLink().withTitle("Updated Link").withDisplayOrder(5);
        var result = testKit.method(QuickLinkEntity::update).invoke(updated);

        assertThat(result.isReply()).isTrue();
        assertThat(testKit.getState().title()).isEqualTo("Updated Link");
        assertThat(testKit.getState().displayOrder()).isEqualTo(5);
    }

    @Test
    void shouldDeleteQuickLink() {
        var testKit = KeyValueEntityTestKit.of("link-1", QuickLinkEntity::new);
        testKit.method(QuickLinkEntity::create).invoke(sampleLink());
        var result = testKit.method(QuickLinkEntity::delete).invoke();
        assertThat(result.isReply()).isTrue();
    }

    @Test
    void shouldGetQuickLink() {
        var testKit = KeyValueEntityTestKit.of("link-1", QuickLinkEntity::new);
        testKit.method(QuickLinkEntity::create).invoke(sampleLink());
        var result = testKit.method(QuickLinkEntity::get).invoke();
        assertThat(result.isReply()).isTrue();
        assertThat(result.getReply().url()).isEqualTo("/deals/register");
    }
}
