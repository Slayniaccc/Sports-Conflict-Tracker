package com.slayniaccc.sportsconflicttracker.controller;
import com.slayniaccc.sportsconflicttracker.repository.AppUserRepository;
import com.slayniaccc.sportsconflicttracker.dto.RegisterUserRequest;
import com.slayniaccc.sportsconflicttracker.entity.AppUserEntity;
import com.slayniaccc.sportsconflicttracker.dto.UserResponse;
import com.slayniaccc.sportsconflicttracker.config.JwtUtil;
import com.slayniaccc.sportsconflicttracker.dto.LoginRequest;
import com.slayniaccc.sportsconflicttracker.dto.LoginResponse;
import org.springframework.http.HttpStatus;
import java.util.Optional;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import com.slayniaccc.sportsconflicttracker.service.PasswordPolicy;
import java.time.Instant;
import java.util.Map;
import com.slayniaccc.sportsconflicttracker.service.EmailPolicy;

@RestController
public class AppUserController{
private final AppUserRepository appUserRepository;
private final PasswordEncoder passwordEncoder;
private final JwtUtil jwtUtil;

public AppUserController(AppUserRepository appUserRepository, PasswordEncoder passwordEncoder, JwtUtil jwtUtil){
    this.appUserRepository = appUserRepository;
    this.passwordEncoder = passwordEncoder;
    this.jwtUtil = jwtUtil;
}


@PostMapping("/api/users/register")
public ResponseEntity<?> register(@RequestBody RegisterUserRequest request){
    String email = EmailPolicy.clean(request.email());
    Optional<String> problem = EmailPolicy.problem(email)
            .or(() -> PasswordPolicy.problem(request.password()));
    if (problem.isPresent()) {
        return ResponseEntity.badRequest().body(Map.of("message", problem.get()));
    }

         if(appUserRepository.findByEmail(email).isPresent()){
        return ResponseEntity.status(HttpStatus.CONFLICT)
        .body(Map.of("message", "Email already registered"));
    }
    
AppUserEntity user = new AppUserEntity(); //
user.setEmail(email);
user.setPasswordHash(passwordEncoder.encode(request.password()));
user.setCreatedAt(Instant.now());
user.setUpdatedAt(Instant.now());
appUserRepository.save(user);
return ResponseEntity.ok(new UserResponse(user.getId(), user.getEmail(), user.isVerified(), user.getCreatedAt(), user.getUpdatedAt()));
}


@PostMapping("/api/users/login")
public ResponseEntity<LoginResponse> login(@RequestBody LoginRequest logged){
    Optional<AppUserEntity> foundUser = appUserRepository.findByEmail(EmailPolicy.clean(logged.email()));
if(foundUser.isEmpty()){
return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
}
   AppUserEntity user = foundUser.get();

   boolean matches = logged.password() != null && passwordEncoder.matches(logged.password(), user.getPasswordHash());
if(!matches){
     return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
}

 UserResponse response = new UserResponse(user.getId(), user.getEmail(), user.isVerified(), user.getCreatedAt(), user.getUpdatedAt());
 String token = jwtUtil.generateToken(user.getEmail(), user.getTokenVersion());
 LoginResponse loginResponse = new LoginResponse(response, token);
    return ResponseEntity.ok(loginResponse);
}
}


