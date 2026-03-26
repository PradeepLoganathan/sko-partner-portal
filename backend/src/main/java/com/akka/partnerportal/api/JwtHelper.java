package com.akka.partnerportal.api;

import akka.javasdk.http.RequestContext;

import java.util.Optional;

/**
 * Utility for extracting JWT claims from request context.
 * JWT claims expected:
 * - role: partner_user, manager, cro
 * - partner_id: (for partner_user) partner organization ID
 * - user_role: (for partner_user) engineer or seller
 * - impersonate_partner_id: (optional) for impersonation mode
 */
public final class JwtHelper {

    private JwtHelper() {}

    public static Optional<String> getImpersonatePartnerId(RequestContext ctx) {
        return ctx.requestHeader("X-Impersonate-Partner-Id")
                .map(h -> h.value())
                .or(() -> ctx.queryParams().getString("impersonatePartnerId"));
    }

    public static Optional<String> getRole(RequestContext ctx) {
        return ctx.requestHeader("X-Role").map(h -> h.value());
    }

    public static Optional<String> getPartnerId(RequestContext ctx) {
        return ctx.requestHeader("X-Partner-Id").map(h -> h.value());
    }

    public static boolean isImpersonating(RequestContext ctx) {
        return getImpersonatePartnerId(ctx).isPresent();
    }

    public static boolean isManager(RequestContext ctx) {
        return getRole(ctx).map(r -> "manager".equals(r) || "cro".equals(r)).orElse(false);
    }
}
