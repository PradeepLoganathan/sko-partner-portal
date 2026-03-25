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

@Component(id = "deals-by-partner")
public class DealsByPartnerView extends View {

    public record DealEntry(
            String dealId,
            String dealName,
            String partnerId,
            String customerName,
            String projectName,
            long estimatedValue,
            String closeDate,
            String registrationType,
            String partnerContact,
            String group,
            String stage,
            Instant submissionDate,
            Instant lastUpdatedDate) {

        public DealEntry withStage(String stage, Instant updatedAt) {
            return new DealEntry(dealId, dealName, partnerId, customerName, projectName,
                    estimatedValue, closeDate, registrationType, partnerContact, group,
                    stage, submissionDate, updatedAt);
        }
    }

    public record DealEntries(List<DealEntry> deals) {}

    @Consume.FromEventSourcedEntity(DealEntity.class)
    public static class DealsByPartnerUpdater extends TableUpdater<DealEntry> {

        public Effect<DealEntry> onEvent(DealEvent event) {
            var entityId = updateContext().eventSubject().orElse("");
            return switch (event) {
                case DealRegistered e -> effects().updateRow(new DealEntry(
                        entityId,
                        e.dealName(),
                        e.partnerId(),
                        e.customerName(),
                        e.projectName(),
                        e.estimatedValue(),
                        e.closeDate(),
                        e.registrationType(),
                        e.partnerContact(),
                        e.group(),
                        DealStage.SUBMITTED.name(),
                        e.submissionDate(),
                        e.submissionDate()));
                case DealStageAdvanced e -> effects().updateRow(
                        rowState().withStage(e.toStage().name(), e.advancedAt()));
                case DealWon e -> effects().updateRow(
                        rowState().withStage(DealStage.WON.name(), e.wonAt()));
                case DealLost e -> effects().updateRow(
                        rowState().withStage(DealStage.LOST.name(), e.lostAt()));
            };
        }
    }

    @Query("SELECT * AS deals FROM deals_by_partner WHERE partnerId = :partnerId")
    public QueryEffect<DealEntries> getByPartner(String partnerId) {
        return queryResult();
    }

    @Query("SELECT * AS deals FROM deals_by_partner")
    public QueryEffect<DealEntries> getAll() {
        return queryResult();
    }

    @Query("SELECT * AS deals FROM deals_by_partner WHERE stage = :stage")
    public QueryEffect<DealEntries> getByStage(String stage) {
        return queryResult();
    }

    public record PartnerStageFilter(String partnerId, String stage) {}

    @Query("SELECT * AS deals FROM deals_by_partner WHERE partnerId = :partnerId AND stage = :stage")
    public QueryEffect<DealEntries> getByPartnerAndStage(PartnerStageFilter filter) {
        return queryResult();
    }
}
