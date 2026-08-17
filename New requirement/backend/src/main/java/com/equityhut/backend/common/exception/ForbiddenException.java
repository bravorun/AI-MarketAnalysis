package com.equityhut.backend.common.exception;

import com.equityhut.backend.common.ErrorCode;

public class ForbiddenException extends ApiException {

	public ForbiddenException(String message) {
		super(ErrorCode.FORBIDDEN, message);
	}
}
