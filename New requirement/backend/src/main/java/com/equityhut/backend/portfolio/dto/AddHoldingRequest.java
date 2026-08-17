package com.equityhut.backend.portfolio.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

public record AddHoldingRequest(
		@NotBlank(message = "Symbol is required.")
		@Pattern(regexp = "^[A-Za-z0-9]{1,10}$", message = "Symbol must be alphanumeric, up to 10 characters.")
		String symbol,

		@NotNull(message = "Shares are required.") @Positive(message = "Shares must be a positive number.") Integer shares,

		@NotNull(message = "Average price is required.")
		@DecimalMin(value = "0.01", message = "Average price must be positive.")
		BigDecimal avgPrice
) {
}
