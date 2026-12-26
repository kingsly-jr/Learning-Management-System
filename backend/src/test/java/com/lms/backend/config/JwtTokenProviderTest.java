package com.lms.backend.config;

import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class JwtTokenProviderTest {

    private static final String VALID_SECRET = "TestJWTSecretKeyThatIsAtLeast32BytesLongForHS256!";

    @Test
    void constructorRejectsBlankSecret() {
        assertThrows(IllegalStateException.class, () -> new JwtTokenProvider("", 60_000L));
        assertThrows(IllegalStateException.class, () -> new JwtTokenProvider("   ", 60_000L));
    }

    @Test
    void constructorRejectsShortSecret() {
        assertThrows(IllegalStateException.class, () -> new JwtTokenProvider("too-short", 60_000L));
    }

    @Test
    void generateAndValidateTokenSucceeds() {
        JwtTokenProvider provider = new JwtTokenProvider(VALID_SECRET, 60_000L);
        UserDetails principal = new User("alice", "hashed", List.of(new SimpleGrantedAuthority("ROLE_STUDENT")));
        UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                principal, null, principal.getAuthorities());

        String token = provider.generateToken(auth);

        assertNotNull(token);
        assertTrue(provider.validateToken(token));
        assertEquals("alice", provider.getUsernameFromJWT(token));
    }

    @Test
    void validateTokenRejectsTamperedToken() {
        JwtTokenProvider provider = new JwtTokenProvider(VALID_SECRET, 60_000L);
        assertFalse(provider.validateToken("invalid.jwt.token"));
    }
}
