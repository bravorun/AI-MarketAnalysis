package com.equityhut.backend.aigateway.dto;

import java.math.BigDecimal;

public record PortfolioHoldingSnapshot(String symbol, int shares, BigDecimal avgPrice) {
}
