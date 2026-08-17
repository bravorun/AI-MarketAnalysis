package com.equityhut.backend.auth.dto;

public record AuthResponse(String accessToken, UserResponse user) {
}
