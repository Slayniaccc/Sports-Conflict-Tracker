package com.slayniaccc.sportsconflicttracker.service;

import java.util.Locale;
import java.util.Optional;
import java.util.regex.Pattern;

public final class EmailPolicy {
    public static final int MAX_LENGTH = 255;
    private static final Pattern SHAPE = Pattern.compile("[^\\s@]+@[^\\s@]+\\.[^\\s@]+");

    private EmailPolicy() {}

    public static String clean(String email) {
        return email == null ? "" : email.strip().toLowerCase(Locale.ROOT); 
    }

    public static Optional<String> problem(String email) {
        if (email.isEmpty()) return Optional.of("Enter your email.");
        if (email.length() > MAX_LENGTH || !SHAPE.matcher(email).matches()) {
            return Optional.of("Enter a valid email address.");
        }
        return Optional.empty();
    }
}