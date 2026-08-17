package com.equityhut.backend.aigateway;

/**
 * Fallback never throws to the caller (ARCHITECTURE.md §5) — every AI Gateway capability
 * returns one of these instead of raising an exception, so panels can render a friendly
 * degraded state rather than crash.
 */
public sealed interface AiResult<T> {

	record Success<T>(T data) implements AiResult<T> {
	}

	record Degraded<T>(String reason) implements AiResult<T> {
	}

	static <T> AiResult<T> success(T data) {
		return new Success<>(data);
	}

	static <T> AiResult<T> degraded(String reason) {
		return new Degraded<>(reason);
	}

	default boolean isSuccess() {
		return this instanceof Success<T>;
	}
}
