package com.akka.partnerportal.domain;

import java.time.Instant;

public record ContentItem(
        String contentId,
        String title,
        String description,
        ContentType contentType,
        String url,
        ContentTags tags,
        boolean featured,
        Instant dateCreated) {

    public ContentItem withTitle(String title) {
        return new ContentItem(contentId, title, description, contentType, url, tags, featured, dateCreated);
    }

    public ContentItem withDescription(String description) {
        return new ContentItem(contentId, title, description, contentType, url, tags, featured, dateCreated);
    }

    public ContentItem withUrl(String url) {
        return new ContentItem(contentId, title, description, contentType, url, tags, featured, dateCreated);
    }

    public ContentItem withTags(ContentTags tags) {
        return new ContentItem(contentId, title, description, contentType, url, tags, featured, dateCreated);
    }

    public ContentItem withFeatured(boolean featured) {
        return new ContentItem(contentId, title, description, contentType, url, tags, featured, dateCreated);
    }
}
