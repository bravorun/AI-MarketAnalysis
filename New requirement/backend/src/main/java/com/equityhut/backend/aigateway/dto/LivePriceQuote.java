package com.equityhut.backend.aigateway.dto;

import java.math.BigDecimal;

public record LivePriceQuote(String symbol, BigDecimal price) {
}
