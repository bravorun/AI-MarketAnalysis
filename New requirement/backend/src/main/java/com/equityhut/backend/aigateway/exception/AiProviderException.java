package com.equityhut.backend.aigateway.exception;

/** Generic, non-throttling AI provider failure. */
public class AiProviderException extends RuntimeException {

	public AiProviderException(String message, Throwable cause) {
		super(message, cause);
	}
}
