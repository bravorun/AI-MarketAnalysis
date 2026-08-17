package com.equityhut.backend.auth;

import com.equityhut.backend.auth.dto.AuthResponse;
import com.equityhut.backend.auth.dto.LoginRequest;
import com.equityhut.backend.auth.dto.SignupRequest;
import com.equityhut.backend.auth.dto.UserResponse;
import com.equityhut.backend.common.exception.EmailInUseException;
import com.equityhut.backend.common.exception.InvalidCredentialsException;
import com.equityhut.backend.security.JwtService;
import com.equityhut.backend.user.User;
import com.equityhut.backend.user.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

	private final UserRepository userRepository;
	private final PasswordEncoder passwordEncoder;
	private final JwtService jwtService;
	private final RefreshTokenService refreshTokenService;

	public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder,
						JwtService jwtService, RefreshTokenService refreshTokenService) {
		this.userRepository = userRepository;
		this.passwordEncoder = passwordEncoder;
		this.jwtService = jwtService;
		this.refreshTokenService = refreshTokenService;
	}

	@Transactional
	public IssuedAuth signup(SignupRequest request) {
		String normalizedEmail = request.email().trim().toLowerCase();
		if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
			throw new EmailInUseException(normalizedEmail);
		}
		User user = new User(normalizedEmail, passwordEncoder.encode(request.password()), request.name().trim());
		userRepository.save(user);
		return issueTokens(user);
	}

	@Transactional
	public IssuedAuth login(LoginRequest request) {
		User user = userRepository.findByEmailIgnoreCase(request.email().trim())
				.orElseThrow(InvalidCredentialsException::new);
		if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
			throw new InvalidCredentialsException();
		}
		return issueTokens(user);
	}

	@Transactional
	public IssuedAuth refresh(String rawRefreshToken) {
		Long userId = refreshTokenService.validateAndGetUserId(rawRefreshToken)
				.orElseThrow(InvalidCredentialsException::new);
		User user = userRepository.findById(userId).orElseThrow(InvalidCredentialsException::new);
		String rotatedRefreshToken = refreshTokenService.rotate(rawRefreshToken, userId);
		String accessToken = jwtService.generateAccessToken(user.getId(), user.getEmail());
		return new IssuedAuth(new AuthResponse(accessToken, UserResponse.from(user)), rotatedRefreshToken);
	}

	@Transactional
	public void logout(String rawRefreshToken) {
		if (rawRefreshToken != null && !rawRefreshToken.isBlank()) {
			refreshTokenService.revoke(rawRefreshToken);
		}
	}

	private IssuedAuth issueTokens(User user) {
		String accessToken = jwtService.generateAccessToken(user.getId(), user.getEmail());
		String refreshToken = refreshTokenService.issue(user.getId());
		return new IssuedAuth(new AuthResponse(accessToken, UserResponse.from(user)), refreshToken);
	}

	public record IssuedAuth(AuthResponse response, String rawRefreshToken) {
	}
}
