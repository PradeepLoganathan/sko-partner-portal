package com.akka.partnerportal.domain;

public record ContentTags(
        String type,
        String audience,
        String useCase,
        String industry,
        String product,
        String salesStage) {
}
