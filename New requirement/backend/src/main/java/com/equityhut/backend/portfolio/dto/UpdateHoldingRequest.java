package com.equityhut.backend.portfolio.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

public record UpdateHoldingRequest(
		@Positive(message = "Shares must be a positive number.") Integer shares,
		@DecimalMin(value = "0.01", message = "Average price must be positive.") BigDecimal avgPrice
) {
}
