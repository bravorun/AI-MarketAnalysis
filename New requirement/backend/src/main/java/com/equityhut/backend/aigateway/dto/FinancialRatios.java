package com.equityhut.backend.aigateway.dto;

import java.math.BigDecimal;

public record FinancialRatios(
		BigDecimal roe,
		BigDecimal roce,
		BigDecimal debtToEquity,
		BigDecimal currentRatio,
		BigDecimal netProfitMarginPercent,
		BigDecimal operatingMarginPercent
) {
}
