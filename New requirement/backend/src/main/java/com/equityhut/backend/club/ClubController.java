package com.equityhut.backend.club;

import com.equityhut.backend.club.dto.ClubSignupRequest;
import com.equityhut.backend.club.dto.ClubSignupResponse;
import com.equityhut.backend.common.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/club")
public class ClubController {

	private final ClubService clubService;

	public ClubController(ClubService clubService) {
		this.clubService = clubService;
	}

	@PostMapping("/signup")
	public ApiResponse<ClubSignupResponse> signup(@Valid @RequestBody ClubSignupRequest request) {
		return ApiResponse.ok(clubService.signup(request));
	}
}
