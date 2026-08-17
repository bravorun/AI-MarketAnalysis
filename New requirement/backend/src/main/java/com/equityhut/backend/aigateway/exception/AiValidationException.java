package com.equityhut.backend.aigateway.exception;

/** Raised when an AI response fails schema validation / structured parsing. */
public class AiValidationException extends RuntimeException {

	public AiValidationException(String message, Throwable cause) {
		super(message, cause);
	}
}
