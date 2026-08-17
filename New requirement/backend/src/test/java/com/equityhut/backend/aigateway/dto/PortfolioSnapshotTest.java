package com.equityhut.backend.aigateway.dto;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class PortfolioSnapshotTest {

	@Test
	void stateHashIsOrderIndependent() {
		var a = new PortfolioSnapshot(List.of(
				new PortfolioHoldingSnapshot("TCS", 10, BigDecimal.valueOf(3550)),
				new PortfolioHoldingSnapshot("INFY", 15, BigDecimal.valueOf(1420))
		));
		var b = new PortfolioSnapshot(List.of(
				new PortfolioHoldingSnapshot("INFY", 15, BigDecimal.valueOf(1420)),
				new PortfolioHoldingSnapshot("TCS", 10, BigDecimal.valueOf(3550))
		));

		assertThat(a.stateHash()).isEqualTo(b.stateHash());
	}

	@Test
	void stateHashChangesWhenHoldingsChange() {
		var a = new PortfolioSnapshot(List.of(new PortfolioHoldingSnapshot("TCS", 10, BigDecimal.valueOf(3550))));
		var b = new PortfolioSnapshot(List.of(new PortfolioHoldingSnapshot("TCS", 20, BigDecimal.valueOf(3550))));

		assertThat(a.stateHash()).isNotEqualTo(b.stateHash());
	}
}
