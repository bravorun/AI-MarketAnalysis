package com.equityhut.backend.aigateway.dto;

import java.math.BigDecimal;

public record KeyMetrics(
		BigDecimal peRatio,
		BigDecimal pbRatio,
		BigDecimal marketCap,
		BigDecimal epsTtm,
		BigDecimal dividendYieldPercent,
		BigDecimal week52High,
		BigDecimal week52Low
) {
}
