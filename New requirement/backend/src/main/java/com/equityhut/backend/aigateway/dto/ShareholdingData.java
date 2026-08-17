package com.equityhut.backend.aigateway.dto;

import java.math.BigDecimal;

public record ShareholdingData(BigDecimal promoterPercent, BigDecimal institutionalPercent, BigDecimal publicPercent) {
}
