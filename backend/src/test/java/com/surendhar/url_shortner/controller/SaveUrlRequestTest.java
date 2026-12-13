package com.surendhar.url_shortner.controller;

import static org.mockito.Mockito.verifyNoInteractions;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import com.surendhar.url_shortner.exception.ApplicationExceptionHandler;
import com.surendhar.url_shortner.service.UrlSevice;

@ExtendWith(MockitoExtension.class)
class SaveUrlRequestTest {
    @Mock
    private UrlSevice service;

    @InjectMocks
    private UrlController controller;

    private MockMvc mvc;

    @BeforeEach
    void setUp() {
        mvc = MockMvcBuilders.standaloneSetup(controller)
                .setControllerAdvice(new ApplicationExceptionHandler())
                .build();
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "https://bad host", "https:///missing-host", "https://example.com/%ZZ",
            "https://example.com:65536", "ftp://example.com", "/relative", ""
    })
    void rejectsInvalidDestinationsBeforeSaving(String url) throws Exception {
        String body = "{\"originalUrl\":\"" + url + "\"}";
        mvc.perform(post("/api/v1/urls").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.statusCode").value(400));
        verifyNoInteractions(service);
    }

    @Test
    void rejectsInvalidEditsBeforeUpdating() throws Exception {
        mvc.perform(put("/api/v1/urls/1").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"originalUrl\":\"https://bad host\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Please enter a valid URL"));
        verifyNoInteractions(service);
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "https://example.com/a%20b?item=1#part", "http://localhost:8080/path",
            "HTTPS://example.org", "http://[::1]:8080/"
    })
    void acceptsWellFormedDestinations(String url) throws Exception {
        String body = "{\"originalUrl\":\"" + url + "\"}";
        mvc.perform(post("/api/v1/urls").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isCreated());
        mvc.perform(put("/api/v1/urls/1").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isOk());
    }
}
