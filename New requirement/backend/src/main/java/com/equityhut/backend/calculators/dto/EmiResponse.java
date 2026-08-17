package com.equityhut.backend.calculators.dto;

import java.math.BigDecimal;

public record EmiResponse(BigDecimal monthlyEmi, BigDecimal totalInterest, BigDecimal totalPayment) {
}
