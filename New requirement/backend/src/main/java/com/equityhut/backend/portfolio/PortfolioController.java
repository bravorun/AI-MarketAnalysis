package com.equityhut.backend.portfolio;

import com.equityhut.backend.common.ApiResponse;
import com.equityhut.backend.portfolio.dto.AddHoldingRequest;
import com.equityhut.backend.portfolio.dto.HoldingResponse;
import com.equityhut.backend.portfolio.dto.UpdateHoldingRequest;
import com.equityhut.backend.security.SecurityUser;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/portfolio")
public class PortfolioController {

	private final PortfolioService portfolioService;

	public PortfolioController(PortfolioService portfolioService) {
		this.portfolioService = portfolioService;
	}

	@GetMapping("/me")
	public ApiResponse<List<HoldingResponse>> getMyHoldings(@AuthenticationPrincipal SecurityUser user) {
		return ApiResponse.ok(portfolioService.getHoldings(user.getUserId()));
	}

	@PostMapping("/add")
	public ResponseEntity<ApiResponse<HoldingResponse>> addHolding(
			@AuthenticationPrincipal SecurityUser user, @Valid @RequestBody AddHoldingRequest request) {
		HoldingResponse response = portfolioService.addHolding(user.getUserId(), request);
		return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(response));
	}

	@PatchMapping("/{id}")
	public ApiResponse<HoldingResponse> updateHolding(
			@AuthenticationPrincipal SecurityUser user, @PathVariable Long id, @Valid @RequestBody UpdateHoldingRequest request) {
		return ApiResponse.ok(portfolioService.updateHolding(user.getUserId(), id, request));
	}

	@DeleteMapping("/{id}")
	public ApiResponse<Void> deleteHolding(@AuthenticationPrincipal SecurityUser user, @PathVariable Long id) {
		portfolioService.deleteHolding(user.getUserId(), id);
		return ApiResponse.ok(null);
	}
}
