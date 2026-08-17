package com.equityhut.backend.aigateway;

import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import com.equityhut.backend.config.AiGatewayProperties;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.util.EnumMap;
import java.util.Map;
import java.util.Optional;

/**
 * Two-tier cache per AI Gateway capability: a "fresh" tier honoring the configured TTL
 * (ARCHITECTURE.md §7), and a longer-lived "stale" tier that backs the Fallback Handler when a
 * live call fails and the fresh entry has already expired (ARCHITECTURE.md §5).
 */
@Component
public class AiCache {

	private static final Duration STALE_TTL = Duration.ofHours(48);

	private final Map<AiCapability, Cache<String, Object>> fresh = new EnumMap<>(AiCapability.class);
	private final Map<AiCapability, Cache<String, Object>> stale = new EnumMap<>(AiCapability.class);

	public AiCache(AiGatewayProperties properties) {
		for (AiCapability capability : AiCapability.values()) {
			fresh.put(capability, build(capability.freshTtl(properties.ttl())));
			stale.put(capability, build(STALE_TTL));
		}
	}

	@SuppressWarnings("unchecked")
	public <T> Optional<T> getFresh(AiCapability capability, String key) {
		return Optional.ofNullable((T) fresh.get(capability).getIfPresent(key));
	}

	@SuppressWarnings("unchecked")
	public <T> Optional<T> getStale(AiCapability capability, String key) {
		return Optional.ofNullable((T) stale.get(capability).getIfPresent(key));
	}

	public void put(AiCapability capability, String key, Object value) {
		fresh.get(capability).put(key, value);
		stale.get(capability).put(key, value);
	}

	private Cache<String, Object> build(Duration ttl) {
		return Caffeine.newBuilder().expireAfterWrite(ttl).maximumSize(2_000).build();
	}
}
