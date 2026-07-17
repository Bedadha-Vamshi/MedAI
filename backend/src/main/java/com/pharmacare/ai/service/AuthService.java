package com.pharmacare.ai.service;

import com.pharmacare.ai.dto.AuthResponse;
import com.pharmacare.ai.dto.LoginRequest;
import com.pharmacare.ai.dto.RegisterRequest;
import com.pharmacare.ai.dto.UserProfileDto;

public interface AuthService {
    AuthResponse register(RegisterRequest request);
    AuthResponse login(LoginRequest request);
    UserProfileDto getProfile(String email);
    UserProfileDto updateProfile(String email, UserProfileDto profileDto);
}
