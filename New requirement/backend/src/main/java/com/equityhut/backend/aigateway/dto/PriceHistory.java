package com.equityhut.backend.aigateway.dto;

import java.util.List;

/** Backs the daily/weekly/monthly toggle on the stock detail price-performance chart (REQUIREMENTS.md §6.5). */
public record PriceHistory(List<PricePoint> daily, List<PricePoint> weekly, List<PricePoint> monthly) {
}
