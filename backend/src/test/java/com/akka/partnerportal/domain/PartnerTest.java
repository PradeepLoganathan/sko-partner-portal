package com.akka.partnerportal.domain;

import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class PartnerTest {

    private Partner createPartner() {
        return new Partner(
                "partner-1",
                "Acme Consulting",
                "Jane Doe",
                "123 Main St",
                "https://acme.com",
                PartnerType.CONSULTING,
                "APAC-South",
                ComplianceStatus.COMPLIANT,
                AllboundStatus.ACTIVE,
                true,
                List.of(),
                Instant.now());
    }

    @Test
    void shouldAddUser() {
        var partner = createPartner();
        var user = new PartnerUser("John Smith", "john@acme.com", UserRole.ENGINEER);

        var updated = partner.addUser(user);

        assertThat(updated.users()).hasSize(1);
        assertThat(updated.users().getFirst().email()).isEqualTo("john@acme.com");
    }

    @Test
    void shouldRejectDuplicateUser() {
        var partner = createPartner()
                .addUser(new PartnerUser("John Smith", "john@acme.com", UserRole.ENGINEER));

        assertThatThrownBy(() ->
                partner.addUser(new PartnerUser("John Smith", "john@acme.com", UserRole.SELLER)))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("already exists");
    }

    @Test
    void shouldRemoveUser() {
        var partner = createPartner()
                .addUser(new PartnerUser("John", "john@acme.com", UserRole.ENGINEER))
                .addUser(new PartnerUser("Jane", "jane@acme.com", UserRole.SELLER));

        var updated = partner.removeUser("john@acme.com");

        assertThat(updated.users()).hasSize(1);
        assertThat(updated.users().getFirst().email()).isEqualTo("jane@acme.com");
    }

    @Test
    void shouldRejectRemoveNonExistentUser() {
        var partner = createPartner();

        assertThatThrownBy(() -> partner.removeUser("nobody@acme.com"))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("not found");
    }

    @Test
    void shouldUpdateComplianceStatus() {
        var partner = createPartner();
        var updated = partner.withComplianceStatus(ComplianceStatus.EXPIRED);
        assertThat(updated.complianceStatus()).isEqualTo(ComplianceStatus.EXPIRED);
        assertThat(updated.companyName()).isEqualTo("Acme Consulting");
    }

    @Test
    void shouldUpdateAllboundStatus() {
        var partner = createPartner();
        var updated = partner.withAllboundStatus(AllboundStatus.INACTIVE);
        assertThat(updated.allboundStatus()).isEqualTo(AllboundStatus.INACTIVE);
    }

    @Test
    void shouldUpdateActiveStatus() {
        var partner = createPartner();
        var updated = partner.withActive(false);
        assertThat(updated.active()).isFalse();
    }

    @Test
    void shouldUpdatePartnerDetails() {
        var partner = createPartner();
        var updated = partner.withUpdated("New Name", "New Owner", "New Address",
                "https://new.com", "EMEA");
        assertThat(updated.companyName()).isEqualTo("New Name");
        assertThat(updated.accountOwner()).isEqualTo("New Owner");
        assertThat(updated.region()).isEqualTo("EMEA");
        assertThat(updated.partnerType()).isEqualTo(PartnerType.CONSULTING);
    }

    @Test
    void shouldCheckHasUser() {
        var partner = createPartner()
                .addUser(new PartnerUser("John", "john@acme.com", UserRole.ENGINEER));

        assertThat(partner.hasUser("john@acme.com")).isTrue();
        assertThat(partner.hasUser("JOHN@ACME.COM")).isTrue();
        assertThat(partner.hasUser("nobody@acme.com")).isFalse();
    }
}
