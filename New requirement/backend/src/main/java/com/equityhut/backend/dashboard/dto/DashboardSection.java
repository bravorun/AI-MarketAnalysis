package com.equityhut.backend.dashboard.dto;

/** Lets any dashboard panel independently carry a degraded marker instead of data (FR-DASH-11). */
public record DashboardSection<T>(T data, String status, String reason) {

	public static <T> DashboardSection<T> ok(T data) {
		return new DashboardSection<>(data, "ok", null);
	}

	public static <T> DashboardSection<T> unavailable(String reason) {
		return new DashboardSection<>(null, "unavailable", reason);
	}
}
