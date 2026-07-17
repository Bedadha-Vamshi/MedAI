package com.pharmacare.ai.service;

import com.pharmacare.ai.dto.AuthResponse;
import com.pharmacare.ai.dto.LoginRequest;
import com.pharmacare.ai.dto.RegisterRequest;
import com.pharmacare.ai.dto.UserProfileDto;
import com.pharmacare.ai.entity.User;
import com.pharmacare.ai.exception.BadRequestException;
import com.pharmacare.ai.exception.ResourceNotFoundException;
import com.pharmacare.ai.mapper.UserMapper;
import com.pharmacare.ai.repository.UserRepository;
import com.pharmacare.ai.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;
    private final AuthenticationManager authenticationManager;
    private final UserMapper userMapper;

    @Override
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email is already in use.");
        }

        User user = User.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(request.getRole())
                .status("ACTIVE")
                .build();

        User savedUser = userRepository.save(user);

        // Generate token upon successful registration
        String token = tokenProvider.generateToken(savedUser.getEmail(), savedUser.getRole().name(), false);

        return AuthResponse.builder()
                .token(token)
                .user(userMapper.toDto(savedUser))
                .build();
    }

    @Override
    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + request.getEmail()));

        String token = tokenProvider.generateToken(user.getEmail(), user.getRole().name(), request.isRememberMe());

        return AuthResponse.builder()
                .token(token)
                .user(userMapper.toDto(user))
                .build();
    }

    @Override
    public UserProfileDto getProfile(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));
        return userMapper.toDto(user);
    }

    @Override
    @Transactional
    public UserProfileDto updateProfile(String email, UserProfileDto profileDto) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        // Update name and phone
        user.setFirstName(profileDto.getFirstName());
        user.setLastName(profileDto.getLastName());
        user.setPhone(profileDto.getPhone());

        // Password change logic (only if both fields are supplied)
        if (profileDto.getCurrentPassword() != null && !profileDto.getCurrentPassword().isEmpty() &&
                profileDto.getNewPassword() != null && !profileDto.getNewPassword().isEmpty()) {

            if (!passwordEncoder.matches(profileDto.getCurrentPassword(), user.getPassword())) {
                throw new BadRequestException("Current password does not match stored records.");
            }

            if (profileDto.getNewPassword().length() < 8) {
                throw new BadRequestException("New password must be at least 8 characters long.");
            }

            user.setPassword(passwordEncoder.encode(profileDto.getNewPassword()));
        }

        User updatedUser = userRepository.save(user);
        return userMapper.toDto(updatedUser);
    }
}
