package com.slayniaccc.sportsconflicttracker.service;

import com.slayniaccc.sportsconflicttracker.entity.AppUserEntity;
import com.slayniaccc.sportsconflicttracker.repository.AppUserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Optional;

@Service
public class AccountService {

    private final AppUserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AccountService(AppUserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public void changePassword(AppUserEntity user, String currentPassword, String newPassword) {
        if (currentPassword == null || !passwordEncoder.matches(currentPassword, user.getPasswordHash())) {
            throw new AccountException("Current password is incorrect.");
        }
        Optional<String> problem = PasswordPolicy.problem(newPassword);
        if (problem.isPresent()) {
            throw new AccountException(problem.get());
        }
        if (newPassword.equals(currentPassword)) {
            throw new AccountException("New password must be different from your current one.");
        }
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        user.bumpTokenVersion();
        user.setUpdatedAt(Instant.now());
        userRepository.save(user);
    }

    public void deleteAccount(AppUserEntity user, String password) {
        if (password == null || !passwordEncoder.matches(password, user.getPasswordHash())) {
            throw new AccountException("Password is incorrect.");
        }
        userRepository.delete(user);
    }
}