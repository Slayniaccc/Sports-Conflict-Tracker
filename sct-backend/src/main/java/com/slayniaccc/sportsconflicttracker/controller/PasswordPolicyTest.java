package com.slayniaccc.sportsconflicttracker.service;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class PasswordPolicyTest {

    @Test
    void acceptsEightCharacters() {
        assertThat(PasswordPolicy.problem("12345678")).isEmpty();
    }

    @Test
    void rejectsSevenCharacters() {
        assertThat(PasswordPolicy.problem("1234567")).contains("Password must be at least 8 characters.");
    }

    @Test
    void rejectsMissingOrBlankPasswords() {
        assertThat(PasswordPolicy.problem(null)).contains("Enter a password.");
        assertThat(PasswordPolicy.problem("        ")).contains("Enter a password.");
    }

    @Test
    void limitsLengthInBytesNotCharacters() {
        assertThat(PasswordPolicy.problem("a".repeat(72))).isEmpty();
        assertThat(PasswordPolicy.problem("a".repeat(73))).contains("Password is too long.");
        // "é" takes 2 bytes, so 37 of them is 74 bytes even though it's only 37 characters
        assertThat(PasswordPolicy.problem("\u00e9".repeat(37))).contains("Password is too long.");
    }
}