package com.slayniaccc.sportsconflicttracker.config;

import com.slayniaccc.sportsconflicttracker.entity.AppUserEntity;
import com.slayniaccc.sportsconflicttracker.repository.AppUserRepository;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.util.ReflectionTestUtils;

import java.nio.charset.StandardCharsets;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class JwtAuthFilterTest {

    private static final String SECRET = "test-only-jwt-secret-not-used-anywhere-real-0123456789abcdef";
    private static final String EMAIL = "fan@test.com";

    private JwtUtil jwtUtil;
    private AppUserRepository repository;
    private JwtAuthFilter filter;
    private AppUserEntity user;

    @BeforeEach
    void setUp() {
        jwtUtil = new JwtUtil();
        ReflectionTestUtils.setField(jwtUtil, "secret", SECRET); // what @Value does in the real app
        repository = mock(AppUserRepository.class);
        filter = new JwtAuthFilter(jwtUtil, repository);

        user = new AppUserEntity();
        user.setEmail(EMAIL);
        when(repository.findByEmail(EMAIL)).thenReturn(Optional.of(user));
    }

    @AfterEach
    void clearLogin() {
        SecurityContextHolder.clearContext(); // so one test's login can't leak into the next
    }

    /** Sends one request through the filter with the given token. */
    private void sendRequestWith(String token) throws Exception {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader("Authorization", "Bearer " + token);
        filter.doFilter(request, new MockHttpServletResponse(), new MockFilterChain());
    }

    private boolean loggedIn() {
        return SecurityContextHolder.getContext().getAuthentication() != null;
    }

    @Test
    void acceptsATokenWhoseVersionMatches() throws Exception {
        sendRequestWith(jwtUtil.generateToken(EMAIL, user.getTokenVersion()));

        assertThat(loggedIn()).isTrue();
        assertThat(SecurityContextHolder.getContext().getAuthentication().getName()).isEqualTo(EMAIL);
    }

    @Test
    void rejectsATokenFromBeforeThePasswordChanged() throws Exception {
        String oldToken = jwtUtil.generateToken(EMAIL, user.getTokenVersion());
        user.bumpTokenVersion(); // what a password change does

        sendRequestWith(oldToken);

        assertThat(loggedIn()).isFalse();
    }

    @Test
    void rejectsATokenForADeletedAccount() throws Exception {
        String token = jwtUtil.generateToken(EMAIL, 0);
        when(repository.findByEmail(EMAIL)).thenReturn(Optional.empty()); // the row is gone

        sendRequestWith(token);

        assertThat(loggedIn()).isFalse();
    }

    @Test
    void rejectsATokenWithNoVersion() throws Exception {
        // A token issued before versions existed has no "ver" claim at all
        String oldStyle = Jwts.builder()
                .subject(EMAIL)
                .signWith(Keys.hmacShaKeyFor(SECRET.getBytes(StandardCharsets.UTF_8)))
                .compact();

        sendRequestWith(oldStyle);

        assertThat(loggedIn()).isFalse();
    }

    @Test
    void rejectsAGarbageToken() throws Exception {
        sendRequestWith("not.a.token");

        assertThat(loggedIn()).isFalse();
    }
}