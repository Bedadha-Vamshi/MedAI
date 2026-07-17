package com.pharmacare.ai.service;

import com.pharmacare.ai.dto.AISettingsDTO;
import com.pharmacare.ai.entity.AISettings;
import com.pharmacare.ai.entity.User;
import com.pharmacare.ai.exception.ResourceNotFoundException;
import com.pharmacare.ai.repository.AISettingsRepository;
import com.pharmacare.ai.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AISettingsService {

    private final AISettingsRepository aiSettingsRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public AISettingsDTO getSettings(String email) {
        User user = getUser(email);
        AISettings settings = aiSettingsRepository.findByUserId(user.getId())
                .orElseGet(() -> createDefaultSettings(user));
        return toDTO(settings);
    }

    @Transactional
    public AISettingsDTO updateSettings(String email, AISettingsDTO dto) {
        User user = getUser(email);
        AISettings settings = aiSettingsRepository.findByUserId(user.getId())
                .orElseGet(() -> createDefaultSettings(user));

        if (dto.getTheme() != null) settings.setTheme(dto.getTheme());
        if (dto.getLanguage() != null) settings.setLanguage(dto.getLanguage());
        if (dto.getVoice() != null) settings.setVoice(dto.getVoice());
        settings.setClearHistoryOnExit(dto.isClearHistoryOnExit());

        return toDTO(aiSettingsRepository.save(settings));
    }

    private AISettings createDefaultSettings(User user) {
        AISettings settings = AISettings.builder()
                .user(user)
                .theme("dark")
                .language("en")
                .voice("female")
                .clearHistoryOnExit(false)
                .build();
        return aiSettingsRepository.save(settings);
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private AISettingsDTO toDTO(AISettings s) {
        return AISettingsDTO.builder()
                .id(s.getId())
                .theme(s.getTheme())
                .language(s.getLanguage())
                .voice(s.getVoice())
                .clearHistoryOnExit(s.isClearHistoryOnExit())
                .build();
    }
}
