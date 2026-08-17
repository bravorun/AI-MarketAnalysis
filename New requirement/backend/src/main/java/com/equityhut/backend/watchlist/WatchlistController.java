package com.equityhut.backend.watchlist;

import com.equityhut.backend.common.ApiResponse;
import com.equityhut.backend.security.SecurityUser;
import com.equityhut.backend.watchlist.dto.AddWatchlistRequest;
import com.equityhut.backend.watchlist.dto.WatchlistItemResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/watchlist")
public class WatchlistController {

	private final WatchlistService watchlistService;

	public WatchlistController(WatchlistService watchlistService) {
		this.watchlistService = watchlistService;
	}

	@GetMapping("/me")
	public ApiResponse<List<WatchlistItemResponse>> getMyWatchlist(@AuthenticationPrincipal SecurityUser user) {
		return ApiResponse.ok(watchlistService.getWatchlist(user.getUserId()));
	}

	@PostMapping("/add")
	public ResponseEntity<ApiResponse<WatchlistItemResponse>> addToWatchlist(
			@AuthenticationPrincipal SecurityUser user, @Valid @RequestBody AddWatchlistRequest request) {
		WatchlistItemResponse response = watchlistService.addToWatchlist(user.getUserId(), request);
		return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(response));
	}

	@DeleteMapping("/{id}")
	public ApiResponse<Void> removeFromWatchlist(@AuthenticationPrincipal SecurityUser user, @PathVariable Long id) {
		watchlistService.removeFromWatchlist(user.getUserId(), id);
		return ApiResponse.ok(null);
	}
}
