package com.equityhut.backend.common.exception;

import com.equityhut.backend.common.ErrorCode;

public class NotFoundException extends ApiException {

	public NotFoundException(String message) {
		super(ErrorCode.NOT_FOUND, message);
	}
}
