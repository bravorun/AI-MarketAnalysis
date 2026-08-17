package com.equityhut.backend.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "equityhut.ai-gateway")
public record AiGatewayProperties(int maxRetries, long initialBackoffMs, Ttl ttl) {

	public record Ttl(
			long indicesMinutes,
			long newsMinutes,
			long recommendationsMinutes,
			long livePriceMinutes,
			long stockAnalysisMinutes,
			long adviceHours
	) {
	}
}
