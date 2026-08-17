package com.equityhut.backend.portfolio.dto;

import java.math.BigDecimal;

public record HoldingResponse(
		Long id,
		String symbol,
		Integer shares,
		BigDecimal avgPrice,
		BigDecimal currentPrice,
		BigDecimal currentValue,
		BigDecimal investedValue,
		BigDecimal pnl,
		BigDecimal pnlPercent,
		String priceSource
) {
}
