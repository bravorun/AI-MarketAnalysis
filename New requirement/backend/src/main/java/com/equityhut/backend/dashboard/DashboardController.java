package com.equityhut.backend.dashboard;

import com.equityhut.backend.common.ApiResponse;
import com.equityhut.backend.dashboard.dto.DashboardResponse;
import com.equityhut.backend.security.SecurityUser;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

	private final DashboardService dashboardService;

	public DashboardController(DashboardService dashboardService) {
		this.dashboardService = dashboardService;
	}

	@GetMapping
	public ApiResponse<DashboardResponse> getDashboard(@AuthenticationPrincipal SecurityUser user) {
		return ApiResponse.ok(dashboardService.getDashboard(user.getUserId()));
	}
}
