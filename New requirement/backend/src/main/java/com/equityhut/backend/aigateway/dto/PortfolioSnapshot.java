package com.equityhut.backend.aigateway.dto;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Base64;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Input to {@code getPortfolioAdvice} — the advice cache key is derived from {@link #stateHash()}
 * so it self-invalidates whenever the portfolio changes (ARCHITECTURE.md §7).
 */
public record PortfolioSnapshot(List<PortfolioHoldingSnapshot> holdings) {

	public String stateHash() {
		String canonical = holdings.stream()
				.sorted((a, b) -> a.symbol().compareTo(b.symbol()))
				.map(h -> h.symbol() + ":" + h.shares() + ":" + h.avgPrice())
				.collect(Collectors.joining("|"));
		try {
			MessageDigest digest = MessageDigest.getInstance("SHA-256");
			byte[] hashed = digest.digest(canonical.getBytes(StandardCharsets.UTF_8));
			return Base64.getUrlEncoder().withoutPadding().encodeToString(hashed);
		} catch (NoSuchAlgorithmException e) {
			throw new IllegalStateException("SHA-256 not available", e);
		}
	}
}
