package com.equityhut.backend.dashboard.dto;

import com.equityhut.backend.aigateway.dto.IndexQuote;
import com.equityhut.backend.aigateway.dto.MarketNewsItem;
import com.equityhut.backend.aigateway.dto.PortfolioAdvice;
import com.equityhut.backend.aigateway.dto.RecommendationItem;
import com.equityhut.backend.portfolio.dto.PortfolioSummaryResponse;

import java.util.List;

public record DashboardResponse(
		PortfolioSummaryResponse portfolio,
		DashboardSection<List<IndexQuote>> indices,
		DashboardSection<List<MarketNewsItem>> news,
		DashboardSection<List<RecommendationItem>> recommendations,
		DashboardSection<PortfolioAdvice> advice
) {
}
