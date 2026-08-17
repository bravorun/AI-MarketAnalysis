package com.equityhut.backend.aigateway.dto;

import java.util.List;

public record LivePricesResult(List<LivePriceQuote> prices) {
}
