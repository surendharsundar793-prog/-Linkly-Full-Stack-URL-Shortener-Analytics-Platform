package com.surendhar.url_shortner.exception;

import org.springframework.http.HttpStatus;

public class ShortCodeException extends RuntimeException {
	private final HttpStatus status;

	public ShortCodeException(HttpStatus status, String message) {
		super(message);
		this.status = status;
	}

	public HttpStatus getStatus() {
		return status;
	}
}
