package com.surendhar.url_shortner.entity;

import java.time.LocalDateTime;
import java.time.ZoneId;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

@Table(name = "urls")
@Entity
public class Url {
	private static final ZoneId LINK_ZONE = ZoneId.of("Asia/Kolkata");

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;
	
	@Column(nullable = false, columnDefinition = "TEXT")
	private String originalUrl;
	@Column(nullable = false, unique = true, length = 10)
	private String shortUrl;
	// Only incrementClickCount writes this field after insert. Edits can carry a stale count.
	@Column(updatable = false)
	private Long clickcount = 0L;
	
	@Column(updatable = false)
	private LocalDateTime createdAt;
	private LocalDateTime updatedAt;

	@ManyToOne
	@JoinColumn(name = "user_id")
	private User user;

	// Native alias inserts and click updates bypass the JPA callbacks.
	public static LocalDateTime currentTime() {
		return LocalDateTime.now(LINK_ZONE);
	}

	@PrePersist
	void onCreate() {
		createdAt = currentTime();
		updatedAt = createdAt;
	}

	@PreUpdate
	void onUpdate() {
		updatedAt = currentTime();
	}

	public Long getId() {
		return id;
	}
	public void setId(Long id) {
		this.id = id;
	}
	public String getOriginalUrl() {
		return originalUrl;
	}
	public void setOriginalUrl(String originalUrl) {
		this.originalUrl = originalUrl;
	}
	public String getShortUrl() {
		return shortUrl;
	}
	public void setShortUrl(String shortUrl) {
		this.shortUrl = shortUrl;
	}
	public Long getClickcount() {
		return clickcount;
	}
	public void setClickcount(Long clickcount) {
		this.clickcount = clickcount;
	}
	public LocalDateTime getCreatedAt() {
		return createdAt;
	}
	public void setCreatedAt(LocalDateTime createdAt) {
		this.createdAt = createdAt;
	}
	public LocalDateTime getUpdatedAt() {
		return updatedAt;
	}
	public void setUpdatedAt(LocalDateTime updatedAt) {
		this.updatedAt = updatedAt;
	}

	public User getUser() {
		return user;
	}

	public void setUser(User user) {
		this.user = user;
	}
}
