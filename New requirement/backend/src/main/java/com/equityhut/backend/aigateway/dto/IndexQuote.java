package com.equityhut.backend.aigateway.dto;

import java.math.BigDecimal;

public record IndexQuote(String symbol, String name, BigDecimal price, BigDecimal changePercent) {
}
