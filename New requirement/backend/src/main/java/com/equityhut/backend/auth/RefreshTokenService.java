package com.equityhut.backend.auth;

import com.equityhut.backend.config.JwtProperties;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.Optional;

@Service
public class RefreshTokenService {

	private static final SecureRandom RANDOM = new SecureRandom();

	private final RefreshTokenRepository refreshTokenRepository;
	private final Duration refreshTokenTtl;

	public RefreshTokenService(RefreshTokenRepository refreshTokenRepository, JwtProperties jwtProperties) {
		this.refreshTokenRepository = refreshTokenRepository;
		this.refreshTokenTtl = Duration.ofDays(jwtProperties.refreshTokenTtlDays());
	}

	public String issue(Long userId) {
		String rawToken = generateRawToken();
		RefreshToken entity = new RefreshToken(userId, hash(rawToken), Instant.now().plus(refreshTokenTtl));
		refreshTokenRepository.save(entity);
		return rawToken;
	}

	public Optional<Long> validateAndGetUserId(String rawToken) {
		return refreshTokenRepository.findByTokenHash(hash(rawToken))
				.filter(RefreshToken::isActive)
				.map(RefreshToken::getUserId);
	}

	public void revoke(String rawToken) {
		refreshTokenRepository.findByTokenHash(hash(rawToken))
				.ifPresent(token -> {
					token.setRevokedAt(Instant.now());
					refreshTokenRepository.save(token);
				});
	}

	public String rotate(String rawOldToken, Long userId) {
		revoke(rawOldToken);
		return issue(userId);
	}

	public Duration ttl() {
		return refreshTokenTtl;
	}

	private String generateRawToken() {
		byte[] bytes = new byte[48];
		RANDOM.nextBytes(bytes);
		return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
	}

	private String hash(String rawToken) {
		try {
			MessageDigest digest = MessageDigest.getInstance("SHA-256");
			byte[] hashed = digest.digest(rawToken.getBytes(StandardCharsets.UTF_8));
			return Base64.getUrlEncoder().withoutPadding().encodeToString(hashed);
		} catch (NoSuchAlgorithmException e) {
			throw new IllegalStateException("SHA-256 not available", e);
		}
	}
}
