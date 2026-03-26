package com.akka.partnerportal.application;

import akka.javasdk.annotations.Component;
import akka.javasdk.annotations.Consume;
import akka.javasdk.annotations.Query;
import akka.javasdk.view.TableUpdater;
import akka.javasdk.view.View;
import com.akka.partnerportal.domain.DealEvent;
import com.akka.partnerportal.domain.DealEvent.*;
import com.akka.partnerportal.domain.DealStage;

import java.time.Instant;
import java.util.List;

@Component(id = "admin-dashboard")
public class AdminDashboardView extends View {

    public record DealMetricsEntry(
            String dealId,
            String partnerId,
            long estimatedValue,
            String stage,
            Instant submissionDate) {

        public DealMetricsEntry withStage(String stage) {
            return new DealMetricsEntry(dealId, partnerId, estimatedValue, stage, submissionDate);
        }
    }

    public record DealMetricsEntries(List<DealMetricsEntry> entries) {}

    @Consume.FromEventSourcedEntity(DealEntity.class)
    public static class DealMetricsUpdater extends TableUpdater<DealMetricsEntry> {

        public Effect<DealMetricsEntry> onEvent(DealEvent event) {
            var entityId = updateContext().eventSubject().orElse("");
            return switch (event) {
                case DealRegistered e -> effects().updateRow(new DealMetricsEntry(
                        entityId,
                        e.partnerId(),
                        e.estimatedValue(),
                        DealStage.SUBMITTED.name(),
                        e.submissionDate()));
                case DealStageAdvanced e -> effects().updateRow(
                        rowState().withStage(e.toStage().name()));
                case DealWon __ -> effects().updateRow(
                        rowState().withStage(DealStage.WON.name()));
                case DealLost __ -> effects().updateRow(
                        rowState().withStage(DealStage.LOST.name()));
            };
        }
    }

    @Query("SELECT * AS entries FROM admin_dashboard")
    public QueryEffect<DealMetricsEntries> getAll() {
        return queryResult();
    }
}
