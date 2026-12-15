package com.surendhar.url_shortner.dto;

import com.surendhar.url_shortner.validation.HttpUrl;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public class SaveUrlRequest {
	
	@NotBlank(message = "Original URL cannot be empty")
	@HttpUrl
	private String originalUrl;

	@Pattern(regexp = "[A-Za-z0-9][A-Za-z0-9_-]{2,9}",
			message = "Use 3–10 letters, numbers, hyphens or underscores. Start with a letter or number.")
	private String alias;

	public String getOriginalUrl() {
		return originalUrl;
	}

	public void setOriginalUrl(String originalUrl) {
		this.originalUrl = originalUrl;
	}

	public String getAlias() {
		return alias;
	}

	public void setAlias(String alias) {
		this.alias = alias == null || alias.isBlank() ? null : alias.strip();
	}
}
