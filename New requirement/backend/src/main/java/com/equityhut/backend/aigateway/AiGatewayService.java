package com.equityhut.backend.aigateway;

import com.equityhut.backend.aigateway.dto.*;

import java.util.List;

/**
 * Single entry point per AI capability (ARCHITECTURE.md §5) — callers never talk to the
 * Bedrock/Spring AI client directly. Every method returns an {@link AiResult}; none throw for
 * ordinary provider failures.
 */
public interface AiGatewayService {

	AiResult<IndicesResult> getIndices();

	AiResult<MarketNewsResult> getMarketNews();

	AiResult<RecommendationsResult> getRecommendations();

	AiResult<LivePricesResult> getLivePrices(List<String> symbols);

	AiResult<StockAnalysis> analyzeStock(String symbol);

	AiResult<PortfolioAdvice> getPortfolioAdvice(Long userId, PortfolioSnapshot snapshot);
}
