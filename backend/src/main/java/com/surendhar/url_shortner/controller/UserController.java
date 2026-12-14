package com.surendhar.url_shortner.controller;

import java.util.List;

import jakarta.validation.Valid;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.surendhar.url_shortner.dto.AuthResponse;
import com.surendhar.url_shortner.dto.UpdateProfileRequest;
import com.surendhar.url_shortner.entity.Url;
import com.surendhar.url_shortner.entity.User;
import com.surendhar.url_shortner.repository.UrlRepository;
import com.surendhar.url_shortner.repository.UserRepository;
import com.surendhar.url_shortner.security.CustomUserDetailsService;
import com.surendhar.url_shortner.security.JwtService;

@CrossOrigin("*")
@RestController
@RequestMapping("/api/v1/users")
public class UserController {

	@Autowired
	private UserRepository userRepository;

	@Autowired
	private UrlRepository urlRepository;

	@Autowired
	private PasswordEncoder passwordEncoder;

	@Autowired
	private JwtService jwtService;

	@Autowired
	private CustomUserDetailsService userDetailsService;

	private User getAuthenticatedUser() {
		Authentication auth = SecurityContextHolder.getContext().getAuthentication();
		if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
			return null;
		}
		return userRepository.findByEmail(auth.getName()).orElse(null);
	}

	@PutMapping("/profile")
	public ResponseEntity<AuthResponse> updateProfile(@Valid @RequestBody UpdateProfileRequest request) {
		User user = getAuthenticatedUser();
		if (user == null) {
			return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
					.body(new AuthResponse(null, null, null, null, null, "Unauthorized"));
		}

		String name = request.getName() == null ? user.getName() : request.getName().trim();
		String email = request.getEmail() == null ? user.getEmail() : request.getEmail().trim();
		boolean emailChanged = !email.equals(user.getEmail());
		String password = request.getPassword();
		if (name.isBlank() || email.isBlank()) {
			return badRequest("Name and email are required.");
		}
		if (emailChanged && userRepository.existsByEmail(email)) {
			return badRequest("Email is already registered by another user.");
		}
		if (password != null) {
			if (password.isBlank() || password.length() < 6) {
				return badRequest("Choose a password with at least 6 characters.");
			}
			if (request.getCurrentPassword() == null
					|| !passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
				return badRequest("Your current password is incorrect.");
			}
			user.setPassword(passwordEncoder.encode(password));
		}
		if (emailChanged || password != null) {
			user.setResetToken(null);
			user.setResetTokenExpiry(null);
		}
		user.setName(name);
		user.setEmail(email);
		userRepository.save(user);

		UserDetails userDetails = userDetailsService.loadUserByUsername(user.getEmail());
		String token = jwtService.generateToken(userDetails);

		AuthResponse response = new AuthResponse(
				token,
				user.getName(),
				user.getEmail(),
				user.getAge(),
				user.getRole(),
				"User data updated on database successfully"
		);

		return ResponseEntity.ok(response);
	}

	private ResponseEntity<AuthResponse> badRequest(String message) {
		return ResponseEntity.badRequest().body(new AuthResponse(null, null, null, null, null, message));
	}

	@DeleteMapping("/profile")
	public ResponseEntity<AuthResponse> deleteAccount() {
		User user = getAuthenticatedUser();
		if (user == null) {
			return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
					.body(new AuthResponse(null, null, null, null, null, "Unauthorized"));
		}

		// 1. Delete all URL records belonging to this user from the database
		List<Url> userUrls = urlRepository.findByUser(user);
		if (userUrls != null && !userUrls.isEmpty()) {
			urlRepository.deleteAll(userUrls);
		}

		// 2. Delete the user record from the database
		userRepository.delete(user);

		AuthResponse response = new AuthResponse(
				null,
				null,
				null,
				null,
				null,
				"Account and all associated URL data deleted from database successfully"
		);

		return ResponseEntity.ok(response);
	}
}
