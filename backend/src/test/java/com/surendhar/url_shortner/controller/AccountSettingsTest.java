package com.surendhar.url_shortner.controller;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.Optional;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.surendhar.url_shortner.dto.ForgotPasswordRequest;
import com.surendhar.url_shortner.dto.UpdateProfileRequest;
import com.surendhar.url_shortner.entity.User;
import com.surendhar.url_shortner.repository.UserRepository;
import com.surendhar.url_shortner.security.CustomUserDetailsService;
import com.surendhar.url_shortner.security.JwtService;
import com.surendhar.url_shortner.service.EmailService;

@ExtendWith(MockitoExtension.class)
class AccountSettingsTest {
    @Mock UserRepository users;
    @Mock PasswordEncoder encoder;
    @Mock EmailService mail;
    @Mock CustomUserDetailsService details;
    @Mock JwtService jwt;
    @InjectMocks UserController settings;
    @InjectMocks AuthController auth;

    private final User user = new User("Demo", "demo@example.org", "hash", 24, "ROLE_USER");

    @BeforeEach
    void signIn() {
        SecurityContextHolder.getContext().setAuthentication(
                UsernamePasswordAuthenticationToken.authenticated(user.getEmail(), null, java.util.List.of()));
        when(users.findByEmail(user.getEmail())).thenReturn(Optional.of(user));
    }

    @AfterEach
    void signOut() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void missingOrWrongCurrentPasswordLeavesAllProfileFieldsAlone() {
        var change = new UpdateProfileRequest("Other", null, "new password");
        assertEquals(400, settings.updateProfile(change).getStatusCode().value());
        change.setCurrentPassword("incorrect");
        assertEquals(400, settings.updateProfile(change).getStatusCode().value());
        assertEquals("Demo", user.getName());
        assertEquals("hash", user.getPassword());
        verify(users, never()).save(any());
    }

    @Test
    void correctPasswordChangesCredentialsAndRetiresPendingReset() {
        user.setResetToken("pending");
        var change = new UpdateProfileRequest(null, null, " next password ");
        change.setCurrentPassword("current");
        when(encoder.matches("current", "hash")).thenReturn(true);
        when(encoder.encode(" next password ")).thenReturn("updated");
        assertEquals(200, settings.updateProfile(change).getStatusCode().value());
        assertEquals("updated", user.getPassword());
        assertNull(user.getResetToken());
        verify(users).save(user);
    }

    @Test
    void recoveryReturnsOnlyTheSameMessageForBothAddresses() {
        var known = auth.forgotPassword(new ForgotPasswordRequest(user.getEmail()));
        var unknown = auth.forgotPassword(new ForgotPasswordRequest("absent@example.org"));
        assertEquals(unknown, known);
        assertEquals(java.util.Set.of("message"), known.getBody().keySet());
        assertNotNull(user.getResetToken());
        assertFalse(known.getBody().toString().contains(user.getResetToken()));
        verify(mail).sendPasswordResetEmail(user.getEmail(), user.getResetToken());
    }
}
