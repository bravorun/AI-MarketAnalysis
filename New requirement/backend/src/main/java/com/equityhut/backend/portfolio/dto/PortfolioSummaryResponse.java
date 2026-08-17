package com.equityhut.backend.portfolio.dto;

import java.math.BigDecimal;

public record PortfolioSummaryResponse(BigDecimal totalInvested, BigDecimal totalCurrent, BigDecimal pnlPercent) {
}
