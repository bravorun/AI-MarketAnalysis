package com.equityhut.backend.club.dto;

/** {@code received} deliberately never claims subscription fulfillment — no email/newsletter backend exists yet (REQUIREMENTS.md §6.8). */
public record ClubSignupResponse(boolean received) {
}
