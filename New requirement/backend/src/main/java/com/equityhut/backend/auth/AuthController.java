package com.equityhut.backend.auth;

import com.equityhut.backend.auth.dto.AuthResponse;
import com.equityhut.backend.auth.dto.LoginRequest;
import com.equityhut.backend.auth.dto.SignupRequest;
import com.equityhut.backend.common.ApiResponse;
import com.equityhut.backend.common.exception.InvalidCredentialsException;
import com.equityhut.backend.config.JwtProperties;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

	private static final String REFRESH_COOKIE_NAME = "refreshToken";
	private static final String REFRESH_COOKIE_PATH = "/api/auth";

	private final AuthService authService;
	private final JwtProperties jwtProperties;

	public AuthController(AuthService authService, JwtProperties jwtProperties) {
		this.authService = authService;
		this.jwtProperties = jwtProperties;
	}

	@PostMapping("/signup")
	public ResponseEntity<ApiResponse<AuthResponse>> signup(@Valid @RequestBody SignupRequest request) {
		AuthService.IssuedAuth issued = authService.signup(request);
		return withRefreshCookie(issued, HttpStatus.CREATED);
	}

	@PostMapping("/login")
	public ResponseEntity<ApiResponse<AuthResponse>> login(@Valid @RequestBody LoginRequest request) {
		AuthService.IssuedAuth issued = authService.login(request);
		return withRefreshCookie(issued, HttpStatus.OK);
	}

	@PostMapping("/refresh")
	public ResponseEntity<ApiResponse<AuthResponse>> refresh(
			@CookieValue(name = REFRESH_COOKIE_NAME, required = false) String refreshToken) {
		if (refreshToken == null) {
			throw new InvalidCredentialsException();
		}
		AuthService.IssuedAuth issued = authService.refresh(refreshToken);
		return withRefreshCookie(issued, HttpStatus.OK);
	}

	@PostMapping("/logout")
	public ResponseEntity<ApiResponse<Void>> logout(
			@CookieValue(name = REFRESH_COOKIE_NAME, required = false) String refreshToken) {
		authService.logout(refreshToken);
		ResponseCookie clearingCookie = ResponseCookie.from(REFRESH_COOKIE_NAME, "")
				.httpOnly(true)
				.secure(jwtProperties.cookieSecure())
				.sameSite("Lax")
				.path(REFRESH_COOKIE_PATH)
				.maxAge(0)
				.build();
		return ResponseEntity.ok()
				.header("Set-Cookie", clearingCookie.toString())
				.body(ApiResponse.ok(null));
	}

	private ResponseEntity<ApiResponse<AuthResponse>> withRefreshCookie(AuthService.IssuedAuth issued, HttpStatus status) {
		ResponseCookie cookie = ResponseCookie.from(REFRESH_COOKIE_NAME, issued.rawRefreshToken())
				.httpOnly(true)
				.secure(jwtProperties.cookieSecure())
				.sameSite("Lax")
				.path(REFRESH_COOKIE_PATH)
				.maxAge(java.time.Duration.ofDays(jwtProperties.refreshTokenTtlDays()))
				.build();
		return ResponseEntity.status(status)
				.header("Set-Cookie", cookie.toString())
				.body(ApiResponse.ok(issued.response()));
	}
}
