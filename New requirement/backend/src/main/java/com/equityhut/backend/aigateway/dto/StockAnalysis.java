package com.equityhut.backend.aigateway.dto;

import java.util.List;

/** Canonical structured payload for FR-STOCK-14 / API_SPEC.md §4 — the full stock research object. */
public record StockAnalysis(
		String symbol,
		String riskLevel,
		String summary,
		String businessBrief,
		String sector,
		String industry,
		List<String> pros,
		List<String> risks,
		ScoreBreakdown scoreBreakdown,
		KeyMetrics keyMetrics,
		FinancialRatios ratios,
		List<CompetitorInfo> competitors,
		FinancialsData financials,
		ShareholdingData shareholding,
		List<StockNewsItem> news,
		StockOutlook outlook,
		PriceHistory priceHistory
) {
}
