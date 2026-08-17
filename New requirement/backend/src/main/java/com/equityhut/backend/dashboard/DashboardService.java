package com.equityhut.backend.dashboard;

import com.equityhut.backend.aigateway.AiGatewayService;
import com.equityhut.backend.aigateway.AiResult;
import com.equityhut.backend.aigateway.dto.*;
import com.equityhut.backend.dashboard.dto.DashboardResponse;
import com.equityhut.backend.dashboard.dto.DashboardSection;
import com.equityhut.backend.portfolio.PortfolioService;
import org.springframework.stereotype.Service;

@Service
public class DashboardService {

	private final PortfolioService portfolioService;
	private final AiGatewayService aiGatewayService;

	public DashboardService(PortfolioService portfolioService, AiGatewayService aiGatewayService) {
		this.portfolioService = portfolioService;
		this.aiGatewayService = aiGatewayService;
	}

	/**
	 * Retrieves each data source in a fixed order — portfolio first, then AI Gateway capabilities
	 * one at a time — so the dashboard never fires five independent, unsequenced provider calls
	 * at once (FR-DASH-08/09, ARCHITECTURE.md §6).
	 */
	public DashboardResponse getDashboard(Long userId) {
		var portfolioSummary = portfolioService.getSummary(userId);
		var indices = toSection(aiGatewayService.getIndices(), IndicesResult::indices);
		var news = toSection(aiGatewayService.getMarketNews(), MarketNewsResult::news);
		var recommendations = toSection(aiGatewayService.getRecommendations(), RecommendationsResult::recommendations);

		var snapshot = portfolioService.toSnapshot(userId);
		var advice = toSection(aiGatewayService.getPortfolioAdvice(userId, snapshot), a -> a);

		return new DashboardResponse(portfolioSummary, indices, news, recommendations, advice);
	}

	private <S, T> DashboardSection<T> toSection(AiResult<S> result, java.util.function.Function<S, T> mapper) {
		if (result instanceof AiResult.Success<S> success) {
			return DashboardSection.ok(mapper.apply(success.data()));
		}
		AiResult.Degraded<S> degraded = (AiResult.Degraded<S>) result;
		return DashboardSection.unavailable(degraded.reason());
	}
}
