package com.equityhut.backend.watchlist.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record AddWatchlistRequest(
		@NotBlank(message = "Symbol is required.")
		@Pattern(regexp = "^[A-Za-z0-9]{1,10}$", message = "Symbol must be alphanumeric, up to 10 characters.")
		String symbol
) {
}
