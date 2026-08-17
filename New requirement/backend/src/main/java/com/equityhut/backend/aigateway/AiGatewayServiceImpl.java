package com.equityhut.backend.aigateway;

import com.equityhut.backend.aigateway.dto.*;
import com.equityhut.backend.aigateway.exception.AiProviderException;
import com.equityhut.backend.aigateway.exception.AiThrottleException;
import com.equityhut.backend.aigateway.exception.AiValidationException;
import com.fasterxml.jackson.core.JsonProcessingException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.retry.NonTransientAiException;
import org.springframework.ai.retry.TransientAiException;
import org.springframework.context.annotation.Lazy;
import org.springframework.retry.support.RetryTemplate;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.function.Supplier;

/**
 * Implements the AI Gateway component described in ARCHITECTURE.md §5: cache check, sequenced
 * provider call, schema validation (via structured-output binding), classified retry, and a
 * fallback that never throws for callers that can render a degraded state.
 */
@Service
public class AiGatewayServiceImpl implements AiGatewayService {

	private static final Logger log = LoggerFactory.getLogger(AiGatewayServiceImpl.class);

	private final ChatClient chatClient;
	private final AiCache cache;
	private final RetryTemplate retryTemplate;

	public AiGatewayServiceImpl(@Lazy ChatClient chatClient, AiCache cache, RetryTemplate retryTemplate) {
		this.chatClient = chatClient;
		this.cache = cache;
		this.retryTemplate = retryTemplate;
	}

	@Override
	public AiResult<IndicesResult> getIndices() {
		return execute(AiCapability.INDICES, "indices",
				() -> call(AiPrompts.indices(), IndicesResult.class));
	}

	@Override
	public AiResult<MarketNewsResult> getMarketNews() {
		return execute(AiCapability.NEWS, "news",
				() -> call(AiPrompts.marketNews(), MarketNewsResult.class));
	}

	@Override
	public AiResult<RecommendationsResult> getRecommendations() {
		return execute(AiCapability.RECOMMENDATIONS, "recommendations",
				() -> call(AiPrompts.recommendations(), RecommendationsResult.class));
	}

	@Override
	public AiResult<LivePricesResult> getLivePrices(List<String> symbols) {
		List<String> normalized = symbols.stream().map(String::toUpperCase).sorted().distinct().toList();
		String key = "prices:" + String.join(",", normalized);
		return execute(AiCapability.LIVE_PRICES, key,
				() -> call(AiPrompts.livePrices(normalized), LivePricesResult.class));
	}

	@Override
	public AiResult<StockAnalysis> analyzeStock(String symbol) {
		String normalized = symbol.toUpperCase();
		return execute(AiCapability.STOCK_ANALYSIS, "analysis:" + normalized,
				() -> call(AiPrompts.analyzeStock(normalized), StockAnalysis.class));
	}

	@Override
	public AiResult<PortfolioAdvice> getPortfolioAdvice(Long userId, PortfolioSnapshot snapshot) {
		String key = "advice:" + userId + ":" + snapshot.stateHash();
		return execute(AiCapability.PORTFOLIO_ADVICE, key,
				() -> call(AiPrompts.portfolioAdvice(snapshot), PortfolioAdvice.class));
	}

	private <T> T call(String userPrompt, Class<T> responseType) {
		try {
			return chatClient.prompt()
					.system(AiPrompts.SYSTEM_PROMPT)
					.user(userPrompt)
					.call()
					.entity(responseType);
		} catch (Exception ex) {
			throw classify(ex);
		}
	}

	private <T> AiResult<T> execute(AiCapability capability, String key, Supplier<T> providerCall) {
		var cached = cache.<T>getFresh(capability, key);
		if (cached.isPresent()) {
			return AiResult.success(cached.get());
		}

		try {
			T result = retryTemplate.execute(context -> providerCall.get());
			cache.put(capability, key, result);
			return AiResult.success(result);
		} catch (Exception ex) {
			log.warn("AI Gateway call failed for {}/{}: {}", capability, key, ex.getMessage());
			var stale = cache.<T>getStale(capability, key);
			if (stale.isPresent()) {
				log.info("Serving stale cached result for {}/{} after provider failure", capability, key);
				return AiResult.success(stale.get());
			}
			return AiResult.degraded(reasonFor(ex));
		}
	}

	private String reasonFor(Exception ex) {
		if (ex instanceof AiThrottleException) {
			return "AI_THROTTLED";
		}
		if (ex instanceof AiValidationException) {
			return "AI_INVALID_RESPONSE";
		}
		return "AI_PROVIDER_ERROR";
	}

	private RuntimeException classify(Exception ex) {
		Throwable cause = ex;
		while (cause != null) {
			if (cause instanceof TransientAiException) {
				return new AiThrottleException("AI provider transient/rate-limit failure", ex);
			}
			if (cause instanceof NonTransientAiException) {
				return new AiProviderException("AI provider rejected the request", ex);
			}
			if (cause instanceof JsonProcessingException) {
				return new AiValidationException("AI response failed schema validation", ex);
			}
			cause = cause.getCause();
		}
		return new AiProviderException("AI provider call failed", ex);
	}
}
