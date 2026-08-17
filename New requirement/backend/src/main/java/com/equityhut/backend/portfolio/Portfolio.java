package com.equityhut.backend.portfolio;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "portfolio")
@Getter
@Setter
@NoArgsConstructor
public class Portfolio {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "user_id", nullable = false)
	private Long userId;

	@Column(nullable = false, length = 10)
	private String symbol;

	@Column(nullable = false)
	private Integer shares;

	@Column(name = "avg_price", nullable = false, precision = 18, scale = 2)
	private BigDecimal avgPrice;

	@Column(name = "created_at", nullable = false, updatable = false)
	private Instant createdAt;

	@Column(name = "updated_at", nullable = false)
	private Instant updatedAt;

	@PrePersist
	void onCreate() {
		Instant now = Instant.now();
		this.createdAt = now;
		this.updatedAt = now;
	}

	@PreUpdate
	void onUpdate() {
		this.updatedAt = Instant.now();
	}

	public Portfolio(Long userId, String symbol, Integer shares, BigDecimal avgPrice) {
		this.userId = userId;
		this.symbol = symbol;
		this.shares = shares;
		this.avgPrice = avgPrice;
	}
}
