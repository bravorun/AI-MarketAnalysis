package com.equityhut.backend.calculators.dto;

import java.math.BigDecimal;

public record SipResponse(BigDecimal investedAmount, BigDecimal estimatedGain, BigDecimal totalCorpus) {
}
