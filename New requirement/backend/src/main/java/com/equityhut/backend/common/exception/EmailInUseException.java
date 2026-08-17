package com.equityhut.backend.common.exception;

import com.equityhut.backend.common.ErrorCode;

public class EmailInUseException extends ApiException {

	public EmailInUseException(String email) {
		super(ErrorCode.EMAIL_IN_USE, "Email is already in use.");
	}
}
