package com.equityhut.backend.common;

import com.equityhut.backend.aigateway.exception.AiUnavailableException;
import com.equityhut.backend.common.exception.ApiException;
import jakarta.validation.ConstraintViolationException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.stream.Collectors;

@RestControllerAdvice
public class GlobalExceptionHandler {

	private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

	@ExceptionHandler(ApiException.class)
	public ResponseEntity<ApiResponse<Void>> handleApiException(ApiException ex) {
		if (ex.errorCode() == ErrorCode.INTERNAL_ERROR) {
			log.error("Unhandled API exception", ex);
		}
		return respond(ex.errorCode(), ex.getMessage());
	}

	@ExceptionHandler(AiUnavailableException.class)
	public ResponseEntity<ApiResponse<Void>> handleAiUnavailable(AiUnavailableException ex) {
		log.warn("AI provider unavailable: {}", ex.getMessage());
		return respond(ErrorCode.AI_UNAVAILABLE, "AI-generated content is temporarily unavailable. Please try again shortly.");
	}

	@ExceptionHandler(MethodArgumentNotValidException.class)
	public ResponseEntity<ApiResponse<Void>> handleValidation(MethodArgumentNotValidException ex) {
		String message = ex.getBindingResult().getFieldErrors().stream()
				.map(FieldError::getDefaultMessage)
				.collect(Collectors.joining("; "));
		return respond(ErrorCode.VALIDATION_ERROR, message.isBlank() ? "Invalid request." : message);
	}

	@ExceptionHandler(ConstraintViolationException.class)
	public ResponseEntity<ApiResponse<Void>> handleConstraintViolation(ConstraintViolationException ex) {
		return respond(ErrorCode.VALIDATION_ERROR, "Invalid request.");
	}

	@ExceptionHandler({BadCredentialsException.class})
	public ResponseEntity<ApiResponse<Void>> handleBadCredentials(BadCredentialsException ex) {
		return respond(ErrorCode.INVALID_CREDENTIALS, "Invalid email or password.");
	}

	@ExceptionHandler(AccessDeniedException.class)
	public ResponseEntity<ApiResponse<Void>> handleAccessDenied(AccessDeniedException ex) {
		return respond(ErrorCode.FORBIDDEN, "You do not have access to this resource.");
	}

	@ExceptionHandler(Exception.class)
	public ResponseEntity<ApiResponse<Void>> handleUnexpected(Exception ex) {
		log.error("Unexpected error", ex);
		return respond(ErrorCode.INTERNAL_ERROR, "An unexpected error occurred.");
	}

	private ResponseEntity<ApiResponse<Void>> respond(ErrorCode code, String message) {
		return ResponseEntity.status(code.httpStatus())
				.body(ApiResponse.fail(new ApiError(code.name(), message)));
	}
}
