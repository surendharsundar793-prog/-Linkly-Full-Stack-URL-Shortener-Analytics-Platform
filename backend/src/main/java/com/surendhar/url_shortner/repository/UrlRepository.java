package com.surendhar.url_shortner.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.surendhar.url_shortner.entity.Url;
import com.surendhar.url_shortner.entity.User;

public interface UrlRepository extends JpaRepository<Url, Long> {
	
	Optional<Url> findByShortUrl(String shortUrl);

	@Modifying(flushAutomatically = true, clearAutomatically = true)
	@Query("""
			update Url u
			set u.clickcount = coalesce(u.clickcount, 0L) + 1L, u.updatedAt = :updatedAt
			where u.shortUrl = :shortUrl
			""")
	int incrementClickCount(@Param("shortUrl") String shortUrl, @Param("updatedAt") LocalDateTime updatedAt);

	// Let PostgreSQL arbitrate simultaneous claims against the existing unique key.
	@Modifying
	@Query(value = """
			insert into urls (short_url, original_url, user_id, clickcount, created_at, updated_at)
			values (:code, :destination, :userId, 0, :now, :now)
			on conflict (short_url) do nothing
			""", nativeQuery = true)
	int insertIfAvailable(@Param("code") String code, @Param("destination") String destination,
			@Param("userId") Long userId, @Param("now") LocalDateTime now);

	List<Url> findByUser(User user);
	Optional<Url> findByIdAndUser(Long id, User user);

}
