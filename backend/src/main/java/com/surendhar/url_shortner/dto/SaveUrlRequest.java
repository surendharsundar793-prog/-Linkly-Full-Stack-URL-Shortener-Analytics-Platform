package com.surendhar.url_shortner.dto;

import com.surendhar.url_shortner.validation.HttpUrl;

import jakarta.validation.constraints.NotBlank;

public class SaveUrlRequest {
	
	@NotBlank(message = "Original URL cannot be empty")
	@HttpUrl
	private String originalUrl;

	public String getOriginalUrl() {
		return originalUrl;
	}

	public void setOriginalUrl(String originalUrl) {
		this.originalUrl = originalUrl;
	}
	

}
