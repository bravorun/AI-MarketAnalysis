package com.equityhut.backend.auth.dto;

import com.equityhut.backend.user.User;

public record UserResponse(Long id, String email, String name, boolean demo) {

	public static UserResponse from(User user) {
		return new UserResponse(user.getId(), user.getEmail(), user.getName(), user.isDemo());
	}
}
