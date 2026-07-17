package com.pharmacare.ai.repository;

import com.pharmacare.ai.entity.AISettings;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface AISettingsRepository extends JpaRepository<AISettings, Long> {
    Optional<AISettings> findByUserId(Long userId);
}
