package com.surendhar.url_shortner.service;

import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.concurrent.ThreadLocalRandom;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationCredentialsNotFoundException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.surendhar.url_shortner.dao.UrlDao;
import com.surendhar.url_shortner.dto.SaveUrlRequest;
import com.surendhar.url_shortner.entity.Url;
import com.surendhar.url_shortner.entity.User;
import com.surendhar.url_shortner.exception.ShortCodeException;
import com.surendhar.url_shortner.exception.UrlNotFoundException;
import com.surendhar.url_shortner.repository.UserRepository;

@Service
public class UrlSevice {
	private static final Set<String> RESERVED = Set.of(
			"api", "assets", "error", "login", "logout", "register", "forgot-password", "reset-password",
			"dashboard", "createurl", "history", "analytics", "profile");
	private static final String ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
	
	@Autowired
	private UrlDao dao;

	@Autowired
	private UserRepository userRepository;

	private User getAuthenticatedUser() {
		Authentication auth = SecurityContextHolder.getContext().getAuthentication();
		if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
			return null;
		}
		String email = auth.getName();
		return userRepository.findByEmail(email).orElse(null);
	}
	
	private String generateShortCode() {
		StringBuilder code = new StringBuilder(6);
		for (int i = 0; i < 6; i++) {
			code.append(ALPHABET.charAt(ThreadLocalRandom.current().nextInt(ALPHABET.length())));
		}
		return code.toString();
	}

	public Url getByShortUrl(String shortUrl) {
		return dao.getByShortUrl(shortUrl);
	}
	
	public Url saveUrl(SaveUrlRequest request) {
		User owner = getAuthenticatedUser();
		if (owner == null) {
			throw new AuthenticationCredentialsNotFoundException(
					"Sign in to create a short link.");
		}

		String alias = request.getAlias();
		if (alias != null) {
			if (RESERVED.contains(alias.toLowerCase(Locale.ROOT))) {
				throw new ShortCodeException(HttpStatus.BAD_REQUEST, "That alias is reserved. Choose another.");
			}
			return dao.createIfAvailable(alias, request.getOriginalUrl(), owner)
					.orElseThrow(() -> new ShortCodeException(HttpStatus.CONFLICT,
							"That alias is already taken. Choose another or leave it blank."));
		}

		for (int attempt = 0; attempt < 10; attempt++) {
			String code = generateShortCode();
			if (RESERVED.contains(code.toLowerCase(Locale.ROOT))) {
				continue;
			}
			var saved = dao.createIfAvailable(code, request.getOriginalUrl(), owner);
			if (saved.isPresent()) {
				return saved.get();
			}
		}
		throw new ShortCodeException(HttpStatus.SERVICE_UNAVAILABLE,
				"Could not generate a short link. Please try again.");
	}

	public List<Url> getAllUrl(){
		User user = getAuthenticatedUser();
		if (user != null) {
			return dao.getAllUrlByUser(user);
		}
		return dao.getAllUrl();
	}
	
	public Url getUrlById(Long id) {
		User user = getAuthenticatedUser();
		Url url = user != null ? dao.getUrlByIdAndUser(id, user) : dao.getUrlById(id);
		if (url == null) {
			throw new UrlNotFoundException("URL not found");
		}
		return url;
	}
	
	public Url updateUrl(Long id, SaveUrlRequest request) {
		Url url = getUrlById(id);
		if (request.getAlias() != null && !url.getShortUrl().equals(request.getAlias())) {
			throw new ShortCodeException(HttpStatus.BAD_REQUEST,
					"Aliases cannot be changed. Create a new link to use a different alias.");
		}
		url.setOriginalUrl(request.getOriginalUrl());
		return dao.saveUrl(url);
	}
	
	public String deleteUrl(Long id) {
		return dao.deleteUrl(getUrlById(id));
	}
	
	public Url reDirectUrl(String shortUrl) {
		return dao.redirectUrl(shortUrl);
	}
}
