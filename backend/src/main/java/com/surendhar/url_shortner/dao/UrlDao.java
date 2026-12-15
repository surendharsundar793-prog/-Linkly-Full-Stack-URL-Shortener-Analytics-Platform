package com.surendhar.url_shortner.dao;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import com.surendhar.url_shortner.entity.Url;
import com.surendhar.url_shortner.entity.User;
import com.surendhar.url_shortner.exception.UrlNotFoundException;
import com.surendhar.url_shortner.repository.UrlRepository;

@Repository
public class UrlDao {
	
	@Autowired
	private UrlRepository ur;
	
	public Url saveUrl(Url url) {
		return ur.save(url);
	}
	
	public List<Url> getAllUrl(){
		return ur.findAll();
	}

	public List<Url> getAllUrlByUser(User user) {
		return ur.findByUser(user);
	}
	
	public Url getUrlById(Long id) {
		return ur.findById(id).orElse(null);
	}

	public Url getUrlByIdAndUser(Long id, User user) {
		return ur.findByIdAndUser(id, user).orElse(null);
	}
	
	public Url updateUrl(Long id, Url url) {
		
		Url daourl = ur.findById(id).orElse(null);
		if(daourl != null) {
			daourl.setOriginalUrl(url.getOriginalUrl());
			
			return ur.save(daourl);
		}
		 throw new UrlNotFoundException("URL not found with ID: " + id);
	}
	
	public String deleteUrl(Url url) {
		ur.delete(url);
		return "URL Deleted Successfully";
	}
	
	@Transactional
	public Optional<Url> createIfAvailable(String code, String destination, User owner) {
		if (ur.insertIfAvailable(code, destination, owner.getId(), Url.currentTime()) == 0) {
			return Optional.empty();
		}
		return Optional.of(ur.findByShortUrl(code).orElseThrow());
	}

	public Url getByShortUrl(String shortUrl) {
		return ur.findByShortUrl(shortUrl).orElse(null);
	}
	
	@Transactional
	public Url redirectUrl(String shortUrl) {
		if (ur.incrementClickCount(shortUrl, Url.currentTime()) == 0) {
			throw new UrlNotFoundException("Short URL not found");
		}
		// The update holds the row lock until we have read the destination.
		return ur.findByShortUrl(shortUrl).orElseThrow();
	}
}
