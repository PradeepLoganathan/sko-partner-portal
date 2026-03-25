package com.akka.partnerportal.domain;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

public record Partner(
        String partnerId,
        String companyName,
        String accountOwner,
        String companyAddress,
        String website,
        PartnerType partnerType,
        String region,
        ComplianceStatus complianceStatus,
        AllboundStatus allboundStatus,
        boolean active,
        List<PartnerUser> users,
        Instant dateCreated) {

    public Partner withCompanyName(String companyName) {
        return new Partner(partnerId, companyName, accountOwner, companyAddress, website,
                partnerType, region, complianceStatus, allboundStatus, active, users, dateCreated);
    }

    public Partner withAccountOwner(String accountOwner) {
        return new Partner(partnerId, companyName, accountOwner, companyAddress, website,
                partnerType, region, complianceStatus, allboundStatus, active, users, dateCreated);
    }

    public Partner withCompanyAddress(String companyAddress) {
        return new Partner(partnerId, companyName, accountOwner, companyAddress, website,
                partnerType, region, complianceStatus, allboundStatus, active, users, dateCreated);
    }

    public Partner withWebsite(String website) {
        return new Partner(partnerId, companyName, accountOwner, companyAddress, website,
                partnerType, region, complianceStatus, allboundStatus, active, users, dateCreated);
    }

    public Partner withRegion(String region) {
        return new Partner(partnerId, companyName, accountOwner, companyAddress, website,
                partnerType, region, complianceStatus, allboundStatus, active, users, dateCreated);
    }

    public Partner withComplianceStatus(ComplianceStatus complianceStatus) {
        return new Partner(partnerId, companyName, accountOwner, companyAddress, website,
                partnerType, region, complianceStatus, allboundStatus, active, users, dateCreated);
    }

    public Partner withAllboundStatus(AllboundStatus allboundStatus) {
        return new Partner(partnerId, companyName, accountOwner, companyAddress, website,
                partnerType, region, complianceStatus, allboundStatus, active, users, dateCreated);
    }

    public Partner withActive(boolean active) {
        return new Partner(partnerId, companyName, accountOwner, companyAddress, website,
                partnerType, region, complianceStatus, allboundStatus, active, users, dateCreated);
    }

    public Partner withUpdated(String companyName, String accountOwner, String companyAddress,
                               String website, String region) {
        return new Partner(partnerId, companyName, accountOwner, companyAddress, website,
                partnerType, region, complianceStatus, allboundStatus, active, users, dateCreated);
    }

    public Partner addUser(PartnerUser user) {
        if (hasUser(user.email())) {
            throw new IllegalArgumentException("User with email " + user.email() + " already exists");
        }
        var updatedUsers = new ArrayList<>(users);
        updatedUsers.add(user);
        return new Partner(partnerId, companyName, accountOwner, companyAddress, website,
                partnerType, region, complianceStatus, allboundStatus, active,
                List.copyOf(updatedUsers), dateCreated);
    }

    public Partner removeUser(String email) {
        if (!hasUser(email)) {
            throw new IllegalArgumentException("User with email " + email + " not found");
        }
        var updatedUsers = users.stream()
                .filter(u -> !u.email().equalsIgnoreCase(email))
                .toList();
        return new Partner(partnerId, companyName, accountOwner, companyAddress, website,
                partnerType, region, complianceStatus, allboundStatus, active,
                updatedUsers, dateCreated);
    }

    public boolean hasUser(String email) {
        return users.stream().anyMatch(u -> u.email().equalsIgnoreCase(email));
    }
}
