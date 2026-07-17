package com.pharmacare.ai.controller;

import com.pharmacare.ai.dto.AuthResponse;
import com.pharmacare.ai.dto.LoginRequest;
import com.pharmacare.ai.dto.RegisterRequest;
import com.pharmacare.ai.dto.UserProfileDto;
import com.pharmacare.ai.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(authService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @GetMapping("/profile")
    public ResponseEntity<UserProfileDto> getProfile(Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(authService.getProfile(principal.getName()));
    }

    @PutMapping("/profile")
    public ResponseEntity<UserProfileDto> updateProfile(Principal principal, @Valid @RequestBody UserProfileDto profileDto) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(authService.updateProfile(principal.getName(), profileDto));
    }

    @PostMapping("/logout")
    public ResponseEntity<Map<String, String>> logout() {
        // In stateless JWT, the client discards the token.
        // We return a standard confirmation response.
        Map<String, String> response = new HashMap<>();
        response.put("message", "Logout successful. Access token cleared.");
        return ResponseEntity.ok(response);
    }
}
