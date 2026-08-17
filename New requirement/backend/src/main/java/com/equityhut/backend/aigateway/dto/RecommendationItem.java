package com.equityhut.backend.aigateway.dto;

import java.math.BigDecimal;

public record RecommendationItem(String symbol, BigDecimal price, String rating, String horizon) {
}
