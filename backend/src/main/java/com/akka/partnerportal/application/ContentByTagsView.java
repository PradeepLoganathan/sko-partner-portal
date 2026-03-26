package com.akka.partnerportal.application;

import akka.javasdk.annotations.Component;
import akka.javasdk.annotations.Consume;
import akka.javasdk.annotations.DeleteHandler;
import akka.javasdk.annotations.Query;
import akka.javasdk.view.TableUpdater;
import akka.javasdk.view.View;
import com.akka.partnerportal.domain.ContentItem;

import java.time.Instant;
import java.util.List;

@Component(id = "content-by-tags")
public class ContentByTagsView extends View {

    public record ContentEntry(
            String contentId,
            String title,
            String description,
            String contentType,
            String url,
            String tagType,
            String tagAudience,
            String tagUseCase,
            String tagIndustry,
            String tagProduct,
            String tagSalesStage,
            boolean featured,
            Instant dateCreated) {}

    public record ContentEntries(List<ContentEntry> items) {}

    @Consume.FromKeyValueEntity(ContentItemEntity.class)
    public static class ContentByTagsUpdater extends TableUpdater<ContentEntry> {

        public Effect<ContentEntry> onUpdate(ContentItem item) {
            var tags = item.tags();
            return effects().updateRow(new ContentEntry(
                    item.contentId(),
                    item.title(),
                    item.description() != null ? item.description() : "",
                    item.contentType() != null ? item.contentType().name() : "",
                    item.url(),
                    tags != null && tags.type() != null ? tags.type() : "",
                    tags != null && tags.audience() != null ? tags.audience() : "",
                    tags != null && tags.useCase() != null ? tags.useCase() : "",
                    tags != null && tags.industry() != null ? tags.industry() : "",
                    tags != null && tags.product() != null ? tags.product() : "",
                    tags != null && tags.salesStage() != null ? tags.salesStage() : "",
                    item.featured(),
                    item.dateCreated()));
        }

        @DeleteHandler
        public Effect<ContentEntry> onDelete() {
            return effects().deleteRow();
        }
    }

    @Query("SELECT * AS items FROM content_by_tags")
    public QueryEffect<ContentEntries> getAll() {
        return queryResult();
    }

    @Query("SELECT * AS items FROM content_by_tags WHERE featured = true")
    public QueryEffect<ContentEntries> getFeatured() {
        return queryResult();
    }

    @Query("SELECT * AS items FROM content_by_tags WHERE tagType = :tagType")
    public QueryEffect<ContentEntries> getByType(String tagType) {
        return queryResult();
    }

    @Query("SELECT * AS items FROM content_by_tags WHERE tagAudience = :tagAudience")
    public QueryEffect<ContentEntries> getByAudience(String tagAudience) {
        return queryResult();
    }

    @Query("SELECT * AS items FROM content_by_tags WHERE tagIndustry = :tagIndustry")
    public QueryEffect<ContentEntries> getByIndustry(String tagIndustry) {
        return queryResult();
    }

    @Query("SELECT * AS items FROM content_by_tags WHERE tagSalesStage = :tagSalesStage")
    public QueryEffect<ContentEntries> getBySalesStage(String tagSalesStage) {
        return queryResult();
    }

    @Query("SELECT * AS items FROM content_by_tags WHERE title = :title")
    public QueryEffect<ContentEntries> getByTitle(String title) {
        return queryResult();
    }
}
