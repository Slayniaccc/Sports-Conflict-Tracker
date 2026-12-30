package com.slayniaccc.sportsconflicttracker.controller;

import com.slayniaccc.sportsconflicttracker.config.JwtUtil;
import com.slayniaccc.sportsconflicttracker.dto.LoginRequest;
import com.slayniaccc.sportsconflicttracker.dto.RegisterUserRequest;
import com.slayniaccc.sportsconflicttracker.entity.AppUserEntity;
import com.slayniaccc.sportsconflicttracker.repository.AppUserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.Mockito.*;

class AppUserControllerTest {

    private final AppUserRepository repository = mock(AppUserRepository.class);
    private final PasswordEncoder encoder = new BCryptPasswordEncoder(4);
    private final AppUserController controller = new AppUserController(repository, encoder, new JwtUtil());

    @Test
    void registerSavesATidyEmail() {
        when(repository.findByEmail("fan@test.com")).thenReturn(Optional.empty());

        controller.register(new RegisterUserRequest("  Fan@Test.COM ", "password1"));

        verify(repository).save(argThat(u -> u.getEmail().equals("fan@test.com")));
    }

    @Test
    void registerRejectsABadEmail() {
        var response = controller.register(new RegisterUserRequest("fan", "password1"));

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
        verify(repository, never()).save(any());
    }

    @Test
    void loginWithoutAPasswordIs401() {
        AppUserEntity user = new AppUserEntity();
        user.setEmail("fan@test.com");
        user.setPasswordHash(encoder.encode("password1"));
        when(repository.findByEmail("fan@test.com")).thenReturn(Optional.of(user));

        var response = controller.login(new LoginRequest("fan@test.com", null));

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
    }
}