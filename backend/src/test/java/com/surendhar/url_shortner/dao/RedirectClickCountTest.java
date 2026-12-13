package com.surendhar.url_shortner.dao;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.Collections;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import com.surendhar.url_shortner.entity.Url;
import com.surendhar.url_shortner.repository.UrlRepository;

@SpringBootTest
class RedirectClickCountTest {
    @Autowired
    private UrlDao dao;
    @Autowired
    private UrlRepository urls;

    private Url link;

    @BeforeEach
    void createLink() {
        Url url = new Url();
        url.setShortUrl(UUID.randomUUID().toString().substring(0, 10));
        url.setOriginalUrl("https://example.org/original");
        link = urls.save(url);
    }

    @AfterEach
    void deleteLink() {
        if (link != null) {
            urls.deleteById(link.getId());
        }
    }

    @Test
    void concurrentRedirectsEachCountOnce() throws Exception {
        int clients = 6;
        var start = new CyclicBarrier(clients);
        Callable<Url> redirect = () -> {
            start.await(10, TimeUnit.SECONDS);
            return dao.redirectUrl(link.getShortUrl());
        };

        try (var pool = Executors.newFixedThreadPool(clients)) {
            var results = pool.invokeAll(Collections.nCopies(clients, redirect), 30, TimeUnit.SECONDS);
            for (var result : results) {
                assertEquals(link.getOriginalUrl(), result.get().getOriginalUrl());
            }
        }

        assertEquals((long) clients, urls.findById(link.getId()).orElseThrow().getClickcount());
    }

    @Test
    void editingAnOlderCopyDoesNotUndoAClick() {
        dao.redirectUrl(link.getShortUrl());
        link.setOriginalUrl("https://example.org/edited");
        dao.saveUrl(link);

        Url saved = urls.findById(link.getId()).orElseThrow();
        assertEquals(link.getOriginalUrl(), saved.getOriginalUrl());
        assertEquals(1L, saved.getClickcount());
    }
}
