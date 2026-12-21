package com.slayniaccc.sportsconflicttracker.controller;

import com.slayniaccc.sportsconflicttracker.config.JwtUtil;
import com.slayniaccc.sportsconflicttracker.dto.ChangePasswordRequest;
import com.slayniaccc.sportsconflicttracker.dto.DeleteAccountRequest;
import com.slayniaccc.sportsconflicttracker.dto.TokenResponse;
import com.slayniaccc.sportsconflicttracker.service.AccountException;
import com.slayniaccc.sportsconflicttracker.service.AccountService;
import com.slayniaccc.sportsconflicttracker.entity.AppUserEntity;
import com.slayniaccc.sportsconflicttracker.entity.TeamEntity;
import com.slayniaccc.sportsconflicttracker.repository.AppUserRepository;
import com.slayniaccc.sportsconflicttracker.repository.TeamRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.bind.annotation.*;


import java.util.Map;

@RestController
@RequestMapping("/api/users/me")
public class UserController{
    private final AppUserRepository userRepository;
    private final TeamRepository teamRepository;
    private final AccountService accountService;
    private final JwtUtil jwtUtil;
    public UserController(AppUserRepository userRepository, TeamRepository teamRepository, AccountService accountService, JwtUtil jwtUtil){
        this.userRepository = userRepository;
        this.teamRepository = teamRepository;
        this.accountService = accountService;
        this.jwtUtil = jwtUtil;
    }
private AppUserEntity currentUser(Authentication auth) {
        return userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
    }
    @GetMapping
    public ResponseEntity<?> getMe(Authentication auth){
              AppUserEntity user = currentUser(auth);
        return ResponseEntity.ok(Map.of(
            "id", user.getId(),
            "email", user.getEmail(),
            "favoriteTeamId", user.getFavoriteTeam() != null ? user.getFavoriteTeam().getId() : 0,
            "favoriteTeamName", user.getFavoriteTeam() != null ? user.getFavoriteTeam().getName() : ""
        ));       
    }

    @PutMapping("/favorite-team")
    public ResponseEntity<?> setFavoriteTeam(@RequestBody Map<String, Long> body, Authentication auth){
        AppUserEntity user = currentUser(auth);
              Long teamId = body.get("teamId");
    if(teamId == null || teamId == 0){
        user.setFavoriteTeam(null);
    } else{
        TeamEntity team = teamRepository.findById(teamId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
                user.setFavoriteTeam(team);
    }
   
                userRepository.save(user);
                return ResponseEntity.ok(Map.of("status", "success"));
    }

        @PutMapping("/password")
    public ResponseEntity<TokenResponse> changePassword(@RequestBody ChangePasswordRequest request, Authentication auth) {
        AppUserEntity user = currentUser(auth);
        accountService.changePassword(user, request.currentPassword(), request.newPassword());
        String token = jwtUtil.generateToken(user.getEmail(), user.getTokenVersion());
        return ResponseEntity.ok(new TokenResponse(token));
    }

        @DeleteMapping
    public ResponseEntity<Void> deleteAccount(@RequestBody DeleteAccountRequest request, Authentication auth) {
        accountService.deleteAccount(currentUser(auth), request.password());
        return ResponseEntity.noContent().build();
    }

    @ExceptionHandler(AccountException.class)
    public ResponseEntity<Map<String, String>> handleAccountProblem(AccountException e) {
        return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
    }
}