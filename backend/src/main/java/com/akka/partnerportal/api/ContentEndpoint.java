package com.akka.partnerportal.api;

import akka.http.javadsl.model.HttpResponse;
import akka.javasdk.annotations.Acl;
import akka.javasdk.annotations.http.*;
import akka.javasdk.client.ComponentClient;
import akka.javasdk.http.AbstractHttpEndpoint;
import akka.javasdk.http.HttpException;
import akka.javasdk.http.HttpResponses;
import com.akka.partnerportal.application.ContentByTagsView;
import com.akka.partnerportal.application.ContentByTagsView.ContentEntries;
import com.akka.partnerportal.application.ContentItemEntity;
import com.akka.partnerportal.domain.ContentItem;
import com.akka.partnerportal.domain.ContentTags;
import com.akka.partnerportal.domain.ContentType;

import java.time.Instant;
import java.util.UUID;

@HttpEndpoint("/content")
@Acl(allow = @Acl.Matcher(principal = Acl.Principal.ALL))
public class ContentEndpoint extends AbstractHttpEndpoint {

    private final ComponentClient componentClient;

    public ContentEndpoint(ComponentClient componentClient) {
        this.componentClient = componentClient;
    }

    public record CreateContentRequest(
            String title,
            String description,
            String contentType,
            String url,
            ContentTags tags,
            boolean featured) {}

    public record CreateContentResponse(String contentId) {}

    public record UpdateContentRequest(
            String title,
            String description,
            String contentType,
            String url,
            ContentTags tags,
            boolean featured) {}

    @Post("/")
    public HttpResponse create(CreateContentRequest request) {
        if (JwtHelper.isImpersonating(requestContext())) {
            throw HttpException.forbidden("Write operations are blocked during impersonation");
        }
        var contentId = UUID.randomUUID().toString();
        var item = new ContentItem(
                contentId,
                request.title(),
                request.description(),
                ContentType.valueOf(request.contentType()),
                request.url(),
                request.tags(),
                request.featured(),
                Instant.now());
        componentClient.forKeyValueEntity(contentId)
                .method(ContentItemEntity::create)
                .invoke(item);
        return HttpResponses.created(new CreateContentResponse(contentId));
    }

    @Get("/{contentId}")
    public ContentItem get(String contentId) {
        return componentClient.forKeyValueEntity(contentId)
                .method(ContentItemEntity::get)
                .invoke();
    }

    @Put("/{contentId}")
    public HttpResponse update(String contentId, UpdateContentRequest request) {
        if (JwtHelper.isImpersonating(requestContext())) {
            throw HttpException.forbidden("Write operations are blocked during impersonation");
        }
        var existing = componentClient.forKeyValueEntity(contentId)
                .method(ContentItemEntity::get)
                .invoke();
        var updated = new ContentItem(
                contentId,
                request.title() != null ? request.title() : existing.title(),
                request.description() != null ? request.description() : existing.description(),
                request.contentType() != null ? ContentType.valueOf(request.contentType()) : existing.contentType(),
                request.url() != null ? request.url() : existing.url(),
                request.tags() != null ? request.tags() : existing.tags(),
                request.featured(),
                existing.dateCreated());
        componentClient.forKeyValueEntity(contentId)
                .method(ContentItemEntity::update)
                .invoke(updated);
        return HttpResponses.ok();
    }

    @Delete("/{contentId}")
    public HttpResponse delete(String contentId) {
        if (JwtHelper.isImpersonating(requestContext())) {
            throw HttpException.forbidden("Write operations are blocked during impersonation");
        }
        componentClient.forKeyValueEntity(contentId)
                .method(ContentItemEntity::delete)
                .invoke();
        return HttpResponses.ok();
    }

    @Get("/")
    public ContentEntries list() {
        var type = requestContext().queryParams().getString("type").orElse(null);
        var audience = requestContext().queryParams().getString("audience").orElse(null);
        var industry = requestContext().queryParams().getString("industry").orElse(null);
        var salesStage = requestContext().queryParams().getString("salesStage").orElse(null);

        if (type != null) {
            return componentClient.forView()
                    .method(ContentByTagsView::getByType).invoke(type);
        }
        if (audience != null) {
            return componentClient.forView()
                    .method(ContentByTagsView::getByAudience).invoke(audience);
        }
        if (industry != null) {
            return componentClient.forView()
                    .method(ContentByTagsView::getByIndustry).invoke(industry);
        }
        if (salesStage != null) {
            return componentClient.forView()
                    .method(ContentByTagsView::getBySalesStage).invoke(salesStage);
        }
        return componentClient.forView()
                .method(ContentByTagsView::getAll).invoke();
    }

    @Get("/featured")
    public ContentEntries featured() {
        return componentClient.forView()
                .method(ContentByTagsView::getFeatured).invoke();
    }

    @Get("/search")
    public ContentEntries search() {
        var q = requestContext().queryParams().getString("q").orElse("").toLowerCase();
        var all = componentClient.forView()
                .method(ContentByTagsView::getAll).invoke();
        var filtered = all.items().stream()
                .filter(item -> (item.title() != null && item.title().toLowerCase().contains(q))
                        || (item.description() != null && item.description().toLowerCase().contains(q)))
                .toList();
        return new ContentEntries(filtered);
    }
}
