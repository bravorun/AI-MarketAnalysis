package com.equityhut.backend.club;

import com.equityhut.backend.club.dto.ClubSignupRequest;
import com.equityhut.backend.club.dto.ClubSignupResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ClubService {

	private final ClubMemberRepository clubMemberRepository;

	public ClubService(ClubMemberRepository clubMemberRepository) {
		this.clubMemberRepository = clubMemberRepository;
	}

	@Transactional
	public ClubSignupResponse signup(ClubSignupRequest request) {
		String normalizedEmail = request.email().trim().toLowerCase();
		if (!clubMemberRepository.existsByEmailIgnoreCase(normalizedEmail)) {
			clubMemberRepository.save(new ClubMember(request.name().trim(), normalizedEmail));
		}
		return new ClubSignupResponse(true);
	}
}
