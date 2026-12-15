package com.surendhar.url_shortner.controller;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import com.surendhar.url_shortner.dao.UrlDao;
import com.surendhar.url_shortner.entity.User;
import com.surendhar.url_shortner.exception.ApplicationExceptionHandler;
import com.surendhar.url_shortner.repository.UrlRepository;
import com.surendhar.url_shortner.repository.UserRepository;

@SpringBootTest
class CustomAliasTest {
    @Autowired private UrlRepository urls;
    @Autowired private UserRepository users;
    @Autowired private UrlDao dao;
    private MockMvc mvc;
    private User owner;
    private final String code = "Ab-_" + UUID.randomUUID().toString().substring(0, 6);

    @BeforeEach
    void prepare(@Autowired UrlController controller, @Autowired RootRedirectController redirect) {
        mvc = MockMvcBuilders.standaloneSetup(controller, redirect)
                .setControllerAdvice(new ApplicationExceptionHandler()).build();
        owner = users.save(new User("Demo", UUID.randomUUID() + "@example.org", "unused", 24, "ROLE_USER"));
        SecurityContextHolder.getContext().setAuthentication(
                UsernamePasswordAuthenticationToken.authenticated(owner.getEmail(), null, List.of()));
    }

    @AfterEach
    void cleanUp() {
        SecurityContextHolder.clearContext();
        urls.deleteAll(urls.findByUser(owner));
        users.delete(owner);
    }

    private ResultActions create(String alias) throws Exception {
        String extra = alias == null ? "" : ",\"alias\":\"" + alias + "\"";
        return mvc.perform(post("/api/v1/urls").contentType(MediaType.APPLICATION_JSON)
                .content("{\"originalUrl\":\"https://example.org/page\"" + extra + "}"));
    }

    @Test
    void customLinkPreservesCaseAndCountsBothRedirectRoutes() throws Exception {
        create(" " + code + " ").andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.shortUrl").value(code))
                .andExpect(jsonPath("$.data.clickcount").value(0));
        for (String prefix : List.of("/", "/api/v1/urls/redirect/")) {
            mvc.perform(get(prefix + code)).andExpect(status().isFound())
                    .andExpect(header().string("Location", "https://example.org/page"));
        }
        var saved = urls.findByShortUrl(code).orElseThrow();
        assertEquals(2L, saved.getClickcount());
        assertEquals(owner.getId(), saved.getUser().getId());
    }

    @Test
    void customAndAutomaticLinksUseTheSameClockOnCreateEditAndRedirect() throws Exception {
        var zone = ZoneId.of("Asia/Kolkata");
        var start = LocalDateTime.now(zone).minusSeconds(1);
        create(code).andExpect(status().isCreated());
        create(null).andExpect(status().isCreated());
        var links = urls.findByUser(owner);
        assertEquals(2, links.size());
        for (var link : links) {
            var created = link.getCreatedAt();
            assertTrue(created.isAfter(start) && created.isBefore(LocalDateTime.now(zone).plusSeconds(1)));
            assertEquals(created, link.getUpdatedAt());
            mvc.perform(put("/api/v1/urls/" + link.getId()).contentType(MediaType.APPLICATION_JSON)
                    .content("{\"originalUrl\":\"https://example.org/edited\"}")).andExpect(status().isOk());
            var edited = urls.findById(link.getId()).orElseThrow().getUpdatedAt();
            assertTrue(!edited.isBefore(created) && edited.isBefore(LocalDateTime.now(zone).plusSeconds(1)));
            mvc.perform(get("/" + link.getShortUrl())).andExpect(status().isFound());
            var opened = urls.findById(link.getId()).orElseThrow();
            assertEquals(created, opened.getCreatedAt());
            assertTrue(!opened.getUpdatedAt().isBefore(edited)
                    && opened.getUpdatedAt().isBefore(LocalDateTime.now(zone).plusSeconds(1)));
        }
    }

    @Test
    void automaticCodesShareTheSameNamespace() throws Exception {
        create(null).andExpect(status().isCreated());
        String issued = urls.findByUser(owner).getFirst().getShortUrl();
        assertTrue(issued.matches("[A-Za-z0-9]{6}"));
        create(issued).andExpect(status().isConflict())
                .andExpect(jsonPath("$.statusCode").value(409));
        create("  ").andExpect(status().isCreated());
        assertEquals(2, urls.findByUser(owner).size());
    }

    @ParameterizedTest
    @ValueSource(strings = { "xx", "elevenchars", "-hello", "my link", "a/b", "a.b", "LoGiN", "API", "dashboard" })
    void malformedAndReservedAliasesNeverCreateLinks(String alias) throws Exception {
        create(alias).andExpect(status().isBadRequest()).andExpect(jsonPath("$.statusCode").value(400));
        assertTrue(urls.findByUser(owner).isEmpty());
    }

    @Test
    void editingTheDestinationKeepsPublishedLinksStable() throws Exception {
        create(code).andExpect(status().isCreated());
        long id = urls.findByShortUrl(code).orElseThrow().getId();
        mvc.perform(put("/api/v1/urls/" + id).contentType(MediaType.APPLICATION_JSON)
                .content("{\"originalUrl\":\"https://example.org/new\",\"alias\":\"replace\"}"))
                .andExpect(status().isBadRequest());
        mvc.perform(put("/api/v1/urls/" + id).contentType(MediaType.APPLICATION_JSON)
                .content("{\"originalUrl\":\"https://example.org/new\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data.shortUrl").value(code));
        mvc.perform(get("/" + code)).andExpect(header().string("Location", "https://example.org/new"));
    }

    @Test
    void onlyOneConcurrentClaimCanWin() throws Exception {
        var barrier = new CyclicBarrier(2);
        try (var pool = Executors.newFixedThreadPool(2)) {
            var first = pool.submit(() -> {
                barrier.await(10, TimeUnit.SECONDS);
                return dao.createIfAvailable(code, "https://example.org/first", owner);
            });
            var second = pool.submit(() -> {
                barrier.await(10, TimeUnit.SECONDS);
                return dao.createIfAvailable(code, "https://example.org/second", owner);
            });
            var a = first.get(15, TimeUnit.SECONDS);
            var b = second.get(15, TimeUnit.SECONDS);
            assertTrue(a.isPresent() ^ b.isPresent());
            assertEquals(a.or(() -> b).orElseThrow().getOriginalUrl(),
                    urls.findByShortUrl(code).orElseThrow().getOriginalUrl());
        }
    }
}
