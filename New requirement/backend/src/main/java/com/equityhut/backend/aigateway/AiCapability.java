package com.equityhut.backend.aigateway;

import com.equityhut.backend.config.AiGatewayProperties;

import java.time.Duration;
import java.util.function.Function;

/** One entry per AI Gateway capability (ARCHITECTURE.md §5) — backs cache-name and TTL lookup. */
public enum AiCapability {

	INDICES(t -> Duration.ofMinutes(t.indicesMinutes())),
	NEWS(t -> Duration.ofMinutes(t.newsMinutes())),
	RECOMMENDATIONS(t -> Duration.ofMinutes(t.recommendationsMinutes())),
	LIVE_PRICES(t -> Duration.ofMinutes(t.livePriceMinutes())),
	STOCK_ANALYSIS(t -> Duration.ofMinutes(t.stockAnalysisMinutes())),
	PORTFOLIO_ADVICE(t -> Duration.ofHours(t.adviceHours()));

	private final Function<AiGatewayProperties.Ttl, Duration> freshTtl;

	AiCapability(Function<AiGatewayProperties.Ttl, Duration> freshTtl) {
		this.freshTtl = freshTtl;
	}

	public Duration freshTtl(AiGatewayProperties.Ttl ttl) {
		return freshTtl.apply(ttl);
	}
}
