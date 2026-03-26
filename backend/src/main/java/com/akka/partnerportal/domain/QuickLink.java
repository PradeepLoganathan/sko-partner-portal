package com.akka.partnerportal.domain;

public record QuickLink(
        String linkId,
        String title,
        String url,
        int displayOrder,
        boolean active) {

    public QuickLink withTitle(String title) {
        return new QuickLink(linkId, title, url, displayOrder, active);
    }

    public QuickLink withUrl(String url) {
        return new QuickLink(linkId, title, url, displayOrder, active);
    }

    public QuickLink withDisplayOrder(int displayOrder) {
        return new QuickLink(linkId, title, url, displayOrder, active);
    }

    public QuickLink withActive(boolean active) {
        return new QuickLink(linkId, title, url, displayOrder, active);
    }
}
