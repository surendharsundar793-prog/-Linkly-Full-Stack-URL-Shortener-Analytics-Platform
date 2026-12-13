package com.surendhar.url_shortner.controller;

import static org.hamcrest.Matchers.nullValue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.context.junit.jupiter.SpringJUnitConfig;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.RequestBuilder;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import com.surendhar.url_shortner.dao.UrlDao;
import com.surendhar.url_shortner.entity.Url;
import com.surendhar.url_shortner.entity.User;
import com.surendhar.url_shortner.exception.ApplicationExceptionHandler;
import com.surendhar.url_shortner.repository.UrlRepository;
import com.surendhar.url_shortner.repository.UserRepository;
import com.surendhar.url_shortner.service.UrlSevice;

@SpringJUnitConfig({UrlController.class, RootRedirectController.class, UrlSevice.class, UrlDao.class})
class UrlNotFoundTest {
    @MockitoBean
    private UrlRepository urls;
    @MockitoBean
    private UserRepository users;

    private MockMvc mvc;

    @BeforeEach
    void setUp(@Autowired UrlController controller, @Autowired RootRedirectController redirect) {
        mvc = MockMvcBuilders.standaloneSetup(controller, redirect)
                .setControllerAdvice(new ApplicationExceptionHandler())
                .build();
    }

    private User signIn() {
        User user = new User();
        String email = "owner@example.org";
        when(users.findByEmail(email)).thenReturn(Optional.of(user));
        SecurityContextHolder.getContext().setAuthentication(
                UsernamePasswordAuthenticationToken.authenticated(email, null, List.of()));
        return user;
    }

    @AfterEach
    void clearAuthentication() {
        SecurityContextHolder.clearContext();
    }

    private void expectMissing(RequestBuilder request, String message) throws Exception {
        mvc.perform(request)
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.statusCode").value(404))
                .andExpect(jsonPath("$.message").value(message))
                .andExpect(jsonPath("$.data").value(nullValue()))
                .andExpect(header().doesNotExist("Location"));
    }

    @Test
    void missingIdDoesNotReturnSuccess() throws Exception {
        User owner = signIn();
        expectMissing(get("/api/v1/urls/42"), "URL not found");
        verify(urls).findByIdAndUser(42L, owner);
    }

    @Test
    void missingUpdateDoesNotInsert() throws Exception {
        signIn();
        expectMissing(put("/api/v1/urls/42").contentType(MediaType.APPLICATION_JSON)
                .content("{\"originalUrl\":\"https://example.org/new\"}"), "URL not found");
        verify(urls, never()).save(any());
    }

    @Test
    void missingDeleteDoesNotWrite() throws Exception {
        signIn();
        expectMissing(delete("/api/v1/urls/42"), "URL not found");
        verify(urls, never()).delete(any());
    }

    @ParameterizedTest
    @ValueSource(strings = {"/absent", "/api/v1/urls/redirect/absent"})
    void missingShortCodeDoesNotRedirect(String path) throws Exception {
        expectMissing(get(path), "Short URL not found");
        verify(urls, never()).save(any());
    }

    @Test
    void existingIdStillReturnsTheLink() throws Exception {
        User owner = signIn();
        Url link = new Url();
        link.setId(42L);
        when(urls.findByIdAndUser(42L, owner)).thenReturn(Optional.of(link));
        mvc.perform(get("/api/v1/urls/42"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id").value(42));
    }
}
