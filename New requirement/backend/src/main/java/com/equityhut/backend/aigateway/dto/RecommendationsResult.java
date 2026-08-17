package com.equityhut.backend.aigateway.dto;

import java.util.List;

public record RecommendationsResult(List<RecommendationItem> recommendations) {
}
