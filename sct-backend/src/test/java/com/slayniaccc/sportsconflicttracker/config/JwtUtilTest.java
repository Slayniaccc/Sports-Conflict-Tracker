package com.slayniaccc.sportsconflicttracker.config;

import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JwtUtilTest {

    private JwtUtil withSecret(String secret) {
        JwtUtil jwtUtil = new JwtUtil();
        ReflectionTestUtils.setField(jwtUtil, "secret", secret);
        return jwtUtil;
    }

    @Test
    void refusesAShortSecret() {
        assertThatThrownBy(() -> withSecret("a".repeat(31)).checkSecret())
                .isInstanceOf(IllegalStateException.class);
    }

    @Test
    void acceptsALongEnoughSecret() {
        assertThatCode(() -> withSecret("a".repeat(32)).checkSecret()).doesNotThrowAnyException();
    }
}