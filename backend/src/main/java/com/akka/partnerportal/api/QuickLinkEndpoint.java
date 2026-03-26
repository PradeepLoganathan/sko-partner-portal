package com.akka.partnerportal.api;

import akka.http.javadsl.model.HttpResponse;
import akka.javasdk.annotations.Acl;
import akka.javasdk.annotations.http.*;
import akka.javasdk.client.ComponentClient;
import akka.javasdk.http.AbstractHttpEndpoint;
import akka.javasdk.http.HttpResponses;
import com.akka.partnerportal.application.QuickLinkEntity;
import com.akka.partnerportal.application.QuickLinksView;
import com.akka.partnerportal.application.QuickLinksView.QuickLinkEntries;
import com.akka.partnerportal.domain.QuickLink;

import java.util.UUID;

@HttpEndpoint("/quick-links")
@Acl(allow = @Acl.Matcher(principal = Acl.Principal.ALL))
public class QuickLinkEndpoint extends AbstractHttpEndpoint {

    private final ComponentClient componentClient;

    public QuickLinkEndpoint(ComponentClient componentClient) {
        this.componentClient = componentClient;
    }

    public record CreateQuickLinkRequest(String title, String url, int displayOrder) {}
    public record CreateQuickLinkResponse(String linkId) {}
    public record UpdateQuickLinkRequest(String title, String url, int displayOrder, boolean active) {}

    @Post("/")
    public HttpResponse create(CreateQuickLinkRequest request) {
        var linkId = UUID.randomUUID().toString();
        var link = new QuickLink(linkId, request.title(), request.url(), request.displayOrder(), true);
        componentClient.forKeyValueEntity(linkId)
                .method(QuickLinkEntity::create)
                .invoke(link);
        return HttpResponses.created(new CreateQuickLinkResponse(linkId));
    }

    @Put("/{linkId}")
    public HttpResponse update(String linkId, UpdateQuickLinkRequest request) {
        var link = new QuickLink(linkId, request.title(), request.url(), request.displayOrder(), request.active());
        componentClient.forKeyValueEntity(linkId)
                .method(QuickLinkEntity::update)
                .invoke(link);
        return HttpResponses.ok();
    }

    @Delete("/{linkId}")
    public HttpResponse delete(String linkId) {
        componentClient.forKeyValueEntity(linkId)
                .method(QuickLinkEntity::delete)
                .invoke();
        return HttpResponses.ok();
    }

    @Get("/")
    public QuickLinkEntries list() {
        return componentClient.forView()
                .method(QuickLinksView::getActiveLinks)
                .invoke();
    }
}
