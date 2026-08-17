package com.equityhut.backend.common.exception;

import com.equityhut.backend.common.ErrorCode;

public class InvalidCredentialsException extends ApiException {

	public InvalidCredentialsException() {
		super(ErrorCode.INVALID_CREDENTIALS, "Invalid email or password.");
	}
}
