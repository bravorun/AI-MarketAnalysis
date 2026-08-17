package com.equityhut.backend.security;

import com.equityhut.backend.config.JwtProperties;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;
import java.util.Optional;

@Service
public class JwtService {

	private static final String CLAIM_USER_ID = "uid";

	private final SecretKey signingKey;
	private final Duration accessTokenTtl;

	public JwtService(JwtProperties jwtProperties) {
		this.signingKey = Keys.hmacShaKeyFor(jwtProperties.secret().getBytes(StandardCharsets.UTF_8));
		this.accessTokenTtl = Duration.ofMinutes(jwtProperties.accessTokenTtlMinutes());
	}

	public String generateAccessToken(Long userId, String email) {
		Instant now = Instant.now();
		return Jwts.builder()
				.subject(email)
				.claim(CLAIM_USER_ID, userId)
				.issuedAt(Date.from(now))
				.expiration(Date.from(now.plus(accessTokenTtl)))
				.signWith(signingKey)
				.compact();
	}

	public Optional<Claims> parseAndValidate(String token) {
		try {
			Claims claims = Jwts.parser()
					.verifyWith(signingKey)
					.build()
					.parseSignedClaims(token)
					.getPayload();
			return Optional.of(claims);
		} catch (JwtException | IllegalArgumentException ex) {
			return Optional.empty();
		}
	}

	public String extractEmail(Claims claims) {
		return claims.getSubject();
	}

	public Long extractUserId(Claims claims) {
		return claims.get(CLAIM_USER_ID, Long.class);
	}
}
