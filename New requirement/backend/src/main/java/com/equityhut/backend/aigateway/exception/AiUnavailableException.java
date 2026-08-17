package com.equityhut.backend.aigateway.exception;

/**
 * Surfaced to a caller only when AI content is required and no cached/fallback data exists at
 * all — maps to HTTP 503 AI_UNAVAILABLE. Panels that can render a degraded state instead
 * (e.g. dashboard sections, FR-DASH-11) must not let this escape; they should catch it and
 * embed a degraded marker in their response instead.
 */
public class AiUnavailableException extends RuntimeException {

	public AiUnavailableException(String reason) {
		super(reason);
	}
}
