package com.equityhut.backend.calculators.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

public record SipRequest(
		@NotNull(message = "Monthly investment is required.") @Positive(message = "Monthly investment must be positive.") BigDecimal monthlyInvestment,
		@NotNull(message = "Expected annual return is required.") @DecimalMin(value = "0", message = "Annual return cannot be negative.") BigDecimal annualReturnPercent,
		@NotNull(message = "Investment period is required.") @Positive(message = "Investment period must be positive.") Integer years
) {
}
