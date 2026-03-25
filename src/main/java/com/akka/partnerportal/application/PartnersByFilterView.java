package com.akka.partnerportal.application;

import akka.javasdk.annotations.Component;
import akka.javasdk.annotations.Consume;
import akka.javasdk.annotations.Query;
import akka.javasdk.view.TableUpdater;
import akka.javasdk.view.View;
import com.akka.partnerportal.domain.PartnerEvent;
import com.akka.partnerportal.domain.PartnerEvent.*;

import java.time.Instant;
import java.util.List;

@Component(id = "partners-by-filter")
public class PartnersByFilterView extends View {

    public record PartnerEntry(
            String partnerId,
            String companyName,
            String accountOwner,
            String partnerType,
            String region,
            String complianceStatus,
            String allboundStatus,
            boolean active,
            int userCount,
            Instant dateCreated) {

        public PartnerEntry withCompanyName(String companyName) {
            return new PartnerEntry(partnerId, companyName, accountOwner, partnerType, region,
                    complianceStatus, allboundStatus, active, userCount, dateCreated);
        }

        public PartnerEntry withAccountOwner(String accountOwner) {
            return new PartnerEntry(partnerId, companyName, accountOwner, partnerType, region,
                    complianceStatus, allboundStatus, active, userCount, dateCreated);
        }

        public PartnerEntry withRegion(String region) {
            return new PartnerEntry(partnerId, companyName, accountOwner, partnerType, region,
                    complianceStatus, allboundStatus, active, userCount, dateCreated);
        }

        public PartnerEntry withComplianceStatus(String complianceStatus) {
            return new PartnerEntry(partnerId, companyName, accountOwner, partnerType, region,
                    complianceStatus, allboundStatus, active, userCount, dateCreated);
        }

        public PartnerEntry withAllboundStatus(String allboundStatus) {
            return new PartnerEntry(partnerId, companyName, accountOwner, partnerType, region,
                    complianceStatus, allboundStatus, active, userCount, dateCreated);
        }

        public PartnerEntry withActive(boolean active) {
            return new PartnerEntry(partnerId, companyName, accountOwner, partnerType, region,
                    complianceStatus, allboundStatus, active, userCount, dateCreated);
        }

        public PartnerEntry withUserCount(int userCount) {
            return new PartnerEntry(partnerId, companyName, accountOwner, partnerType, region,
                    complianceStatus, allboundStatus, active, userCount, dateCreated);
        }
    }

    public record PartnerEntries(List<PartnerEntry> partners) {}

    @Consume.FromEventSourcedEntity(PartnerEntity.class)
    public static class PartnersByFilterUpdater extends TableUpdater<PartnerEntry> {

        public Effect<PartnerEntry> onEvent(PartnerEvent event) {
            var entityId = updateContext().eventSubject().orElse("");
            return switch (event) {
                case PartnerCreated e -> effects().updateRow(new PartnerEntry(
                        entityId,
                        e.companyName(),
                        e.accountOwner(),
                        e.partnerType().name(),
                        e.region(),
                        "COMPLIANT",
                        "ACTIVE",
                        true,
                        0,
                        e.dateCreated()));
                case PartnerUpdated e -> effects().updateRow(rowState()
                        .withCompanyName(e.companyName())
                        .withAccountOwner(e.accountOwner())
                        .withRegion(e.region()));
                case ComplianceStatusChanged e -> effects().updateRow(
                        rowState().withComplianceStatus(e.newStatus().name()));
                case AllboundStatusChanged e -> effects().updateRow(
                        rowState().withAllboundStatus(e.newStatus().name()));
                case ActiveStatusChanged e -> effects().updateRow(
                        rowState().withActive(e.active()));
                case UserAdded __ -> effects().updateRow(
                        rowState().withUserCount(rowState().userCount() + 1));
                case UserRemoved __ -> effects().updateRow(
                        rowState().withUserCount(rowState().userCount() - 1));
            };
        }
    }

    @Query("SELECT * AS partners FROM partners_by_filter")
    public QueryEffect<PartnerEntries> getAll() {
        return queryResult();
    }

    @Query("SELECT * AS partners FROM partners_by_filter WHERE region = :region")
    public QueryEffect<PartnerEntries> getByRegion(String region) {
        return queryResult();
    }

    @Query("SELECT * AS partners FROM partners_by_filter WHERE partnerType = :partnerType")
    public QueryEffect<PartnerEntries> getByType(String partnerType) {
        return queryResult();
    }

    @Query("SELECT * AS partners FROM partners_by_filter WHERE complianceStatus = :complianceStatus")
    public QueryEffect<PartnerEntries> getByComplianceStatus(String complianceStatus) {
        return queryResult();
    }

    @Query("SELECT * AS partners FROM partners_by_filter WHERE active = :active")
    public QueryEffect<PartnerEntries> getByActive(boolean active) {
        return queryResult();
    }
}
