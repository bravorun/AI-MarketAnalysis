package com.equityhut.backend.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record SignupRequest(
		@NotBlank(message = "Email is required.") @Email(message = "Email must be valid.") String email,

		@NotBlank(message = "Password is required.")
		@Size(min = 8, message = "Password must be at least 8 characters.")
		@Pattern(
				regexp = "^(?=.*[A-Z])(?=.*[a-z])(?=.*\\d).+$",
				message = "Password must contain an uppercase letter, a lowercase letter, and a digit."
		)
		String password,

		@NotBlank(message = "Name is required.") String name
) {
}
