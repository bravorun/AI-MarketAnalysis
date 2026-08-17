package com.equityhut.backend.aigateway.exception;

/** Distinct type for rate-limit/throttling responses from the AI provider — see ARCHITECTURE.md §5. */
public class AiThrottleException extends RuntimeException {

	public AiThrottleException(String message, Throwable cause) {
		super(message, cause);
	}
}
