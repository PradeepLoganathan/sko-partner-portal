package com.akka.partnerportal.application;

import akka.javasdk.annotations.Component;
import akka.javasdk.annotations.Consume;
import akka.javasdk.annotations.DeleteHandler;
import akka.javasdk.annotations.Query;
import akka.javasdk.view.TableUpdater;
import akka.javasdk.view.View;
import com.akka.partnerportal.domain.QuickLink;

import java.util.List;

@Component(id = "quick-links-view")
public class QuickLinksView extends View {

    public record QuickLinkEntry(
            String linkId,
            String title,
            String url,
            int displayOrder,
            boolean active) {}

    public record QuickLinkEntries(List<QuickLinkEntry> links) {}

    @Consume.FromKeyValueEntity(QuickLinkEntity.class)
    public static class QuickLinksUpdater extends TableUpdater<QuickLinkEntry> {

        public Effect<QuickLinkEntry> onUpdate(QuickLink link) {
            return effects().updateRow(new QuickLinkEntry(
                    link.linkId(),
                    link.title(),
                    link.url(),
                    link.displayOrder(),
                    link.active()));
        }

        @DeleteHandler
        public Effect<QuickLinkEntry> onDelete() {
            return effects().deleteRow();
        }
    }

    @Query("SELECT * AS links FROM quick_links_view WHERE active = true ORDER BY displayOrder")
    public QueryEffect<QuickLinkEntries> getActiveLinks() {
        return queryResult();
    }
}
