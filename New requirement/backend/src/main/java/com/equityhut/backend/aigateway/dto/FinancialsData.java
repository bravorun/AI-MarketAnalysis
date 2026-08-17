package com.equityhut.backend.aigateway.dto;

import java.math.BigDecimal;
import java.util.List;

/** Three most recent fiscal years, oldest-to-newest or newest-first — consistent across all three lists. */
public record FinancialsData(List<String> years, List<BigDecimal> revenue, List<BigDecimal> netProfit) {
}
