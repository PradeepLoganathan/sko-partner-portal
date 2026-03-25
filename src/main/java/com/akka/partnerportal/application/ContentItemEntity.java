package com.akka.partnerportal.application;

import akka.Done;
import akka.javasdk.annotations.Component;
import akka.javasdk.keyvalueentity.KeyValueEntity;
import com.akka.partnerportal.domain.ContentItem;

@Component(id = "content-item")
public class ContentItemEntity extends KeyValueEntity<ContentItem> {

    public Effect<Done> create(ContentItem item) {
        if (currentState() != null) {
            return effects().error("Content item already exists");
        }
        if (item.title() == null || item.title().isBlank()) {
            return effects().error("Title is required");
        }
        if (item.url() == null || item.url().isBlank()) {
            return effects().error("URL is required");
        }
        if (item.contentType() == null) {
            return effects().error("Content type is required");
        }
        return effects().updateState(item).thenReply(Done.getInstance());
    }

    public Effect<Done> update(ContentItem item) {
        if (currentState() == null) {
            return effects().error("Content item not found");
        }
        if (item.title() == null || item.title().isBlank()) {
            return effects().error("Title is required");
        }
        return effects().updateState(item).thenReply(Done.getInstance());
    }

    public Effect<Done> delete() {
        if (currentState() == null) {
            return effects().error("Content item not found");
        }
        return effects().deleteEntity().thenReply(Done.getInstance());
    }

    public ReadOnlyEffect<ContentItem> get() {
        if (currentState() == null) {
            return effects().error("Content item not found");
        }
        return effects().reply(currentState());
    }
}
