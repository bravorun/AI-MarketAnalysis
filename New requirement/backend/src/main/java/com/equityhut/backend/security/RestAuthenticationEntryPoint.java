package com.equityhut.backend.security;

import com.equityhut.backend.common.ApiError;
import com.equityhut.backend.common.ApiResponse;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.stereotype.Component;

import java.io.IOException;

/**
 * Security-filter-level rejections never reach {@code GlobalExceptionHandler} (that only sees
 * exceptions from the DispatcherServlet's handler chain) — without this, an unauthenticated
 * request gets Spring Security's default bare 403 with no body, breaking the API's
 * "predictable JSON structure" contract (API_SPEC.md, 401 UNAUTHENTICATED).
 */
@Component
public class RestAuthenticationEntryPoint implements AuthenticationEntryPoint {

	private final ObjectMapper objectMapper;

	public RestAuthenticationEntryPoint(ObjectMapper objectMapper) {
		this.objectMapper = objectMapper;
	}

	@Override
	public void commence(HttpServletRequest request, HttpServletResponse response, AuthenticationException authException)
			throws IOException {
		response.setStatus(HttpStatus.UNAUTHORIZED.value());
		response.setContentType(MediaType.APPLICATION_JSON_VALUE);
		ApiResponse<Void> body = ApiResponse.fail(new ApiError("UNAUTHENTICATED", "Authentication is required."));
		objectMapper.writeValue(response.getWriter(), body);
	}
}
