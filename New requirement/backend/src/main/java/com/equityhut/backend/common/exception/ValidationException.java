package com.equityhut.backend.common.exception;

import com.equityhut.backend.common.ErrorCode;

public class ValidationException extends ApiException {

	public ValidationException(String message) {
		super(ErrorCode.VALIDATION_ERROR, message);
	}
}
