package com.equityhut.backend.calculators.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

public record EmiRequest(
		@NotNull(message = "Loan amount is required.") @Positive(message = "Loan amount must be positive.") BigDecimal loanAmount,
		@NotNull(message = "Annual interest rate is required.") @DecimalMin(value = "0", message = "Interest rate cannot be negative.") BigDecimal annualInterestRate,
		@NotNull(message = "Loan tenure is required.") @Positive(message = "Loan tenure must be positive.") Integer tenureYears
) {
}
