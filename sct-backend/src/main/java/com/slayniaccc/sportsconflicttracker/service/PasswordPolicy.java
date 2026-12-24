package com.slayniaccc.sportsconflicttracker.service;

import java.nio.charset.StandardCharsets;
import java.util.Optional;


public final class PasswordPolicy {
    public static final int MIN_LENGTH = 8;
    public static final int MAX_BYTES = 72;

    private PasswordPolicy() {}

 
    public static Optional<String> problem(String password) {
        if (password == null || password.isBlank()) return Optional.of("Enter a password.");
        if (password.length() < MIN_LENGTH) return Optional.of("Password must be at least " + MIN_LENGTH + " characters.");
        if (password.getBytes(StandardCharsets.UTF_8).length > MAX_BYTES) return Optional.of("Password is too long.");
        return Optional.empty();
    }
}