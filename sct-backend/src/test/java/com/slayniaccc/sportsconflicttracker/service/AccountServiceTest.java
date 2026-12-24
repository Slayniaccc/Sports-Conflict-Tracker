package com.slayniaccc.sportsconflicttracker.service;

import com.slayniaccc.sportsconflicttracker.entity.AppUserEntity;
import com.slayniaccc.sportsconflicttracker.repository.AppUserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

class AccountServiceTest {


    private final PasswordEncoder encoder = new BCryptPasswordEncoder(4);
    private AppUserRepository repository;
    private AccountService service;
    private AppUserEntity user;

    @BeforeEach
    void setUp() {
        repository = mock(AppUserRepository.class);
        service = new AccountService(repository, encoder);
        user = new AppUserEntity();
        user.setPasswordHash(encoder.encode("oldpassword"));
    }

    @Test
    void changesThePasswordWhenTheCurrentOneIsRight() {
        service.changePassword(user, "oldpassword", "newpassword");

        assertThat(encoder.matches("newpassword", user.getPasswordHash())).isTrue();
        assertThat(encoder.matches("oldpassword", user.getPasswordHash())).isFalse();
        verify(repository).save(user);
    }

    @Test
    void rejectsAWrongCurrentPassword() {
        assertThatThrownBy(() -> service.changePassword(user, "wrongpassword", "newpassword"))
                .isInstanceOf(AccountException.class)
                .hasMessage("Current password is incorrect.");
        verify(repository, never()).save(any());
    }

    @Test
    void rejectsAWeakNewPassword() {
        assertThatThrownBy(() -> service.changePassword(user, "oldpassword", "short"))
                .isInstanceOf(AccountException.class)
                .hasMessage("Password must be at least 8 characters.");
        verify(repository, never()).save(any());
    }

    @Test
    void rejectsReusingTheCurrentPassword() {
        assertThatThrownBy(() -> service.changePassword(user, "oldpassword", "oldpassword"))
                .isInstanceOf(AccountException.class)
                .hasMessage("New password must be different from your current one.");
        verify(repository, never()).save(any());
    }
        @Test
    void changingThePasswordBumpsTheTokenVersion() {
        int before = user.getTokenVersion();
        service.changePassword(user, "oldpassword", "newpassword");
        assertThat(user.getTokenVersion()).isEqualTo(before + 1);
    }

    @Test
    void deletesTheAccountWhenThePasswordIsRight() {
        service.deleteAccount(user, "oldpassword");
        verify(repository).delete(user);
    }

    @Test
    void keepsTheAccountWhenThePasswordIsWrong() {
        assertThatThrownBy(() -> service.deleteAccount(user, "wrongpassword"))
                .isInstanceOf(AccountException.class)
                .hasMessage("Password is incorrect.");
        verify(repository, never()).delete(any());
    }

    @Test
    void keepsTheAccountWhenNoPasswordIsGiven() {
        assertThatThrownBy(() -> service.deleteAccount(user, null))
                .isInstanceOf(AccountException.class);
        verify(repository, never()).delete(any());
    }
}