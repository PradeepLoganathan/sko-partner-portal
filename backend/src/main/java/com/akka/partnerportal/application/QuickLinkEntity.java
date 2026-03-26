package com.akka.partnerportal.application;

import akka.Done;
import akka.javasdk.annotations.Component;
import akka.javasdk.keyvalueentity.KeyValueEntity;
import com.akka.partnerportal.domain.QuickLink;

@Component(id = "quick-link")
public class QuickLinkEntity extends KeyValueEntity<QuickLink> {

    public Effect<Done> create(QuickLink link) {
        if (currentState() != null) {
            return effects().error("Quick link already exists");
        }
        if (link.title() == null || link.title().isBlank()) {
            return effects().error("Title is required");
        }
        if (link.url() == null || link.url().isBlank()) {
            return effects().error("URL is required");
        }
        return effects().updateState(link).thenReply(Done.getInstance());
    }

    public Effect<Done> update(QuickLink link) {
        if (currentState() == null) {
            return effects().error("Quick link not found");
        }
        return effects().updateState(link).thenReply(Done.getInstance());
    }

    public Effect<Done> delete() {
        if (currentState() == null) {
            return effects().error("Quick link not found");
        }
        return effects().deleteEntity().thenReply(Done.getInstance());
    }

    public ReadOnlyEffect<QuickLink> get() {
        if (currentState() == null) {
            return effects().error("Quick link not found");
        }
        return effects().reply(currentState());
    }
}
