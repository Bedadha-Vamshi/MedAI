package com.pharmacare.ai.service;

import com.pharmacare.ai.dto.MedicineResponseDTO;
import com.pharmacare.ai.entity.*;
import com.pharmacare.ai.exception.ResourceNotFoundException;
import com.pharmacare.ai.mapper.MedicineMapper;
import com.pharmacare.ai.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RecentlyViewedService {

    private final RecentlyViewedRepository recentlyViewedRepository;
    private final UserRepository userRepository;
    private final MedicineRepository medicineRepository;
    private final MedicineMapper medicineMapper;

    @Transactional
    public void track(String email, Long medicineId) {
        User user = getUser(email);
        Medicine medicine = medicineRepository.findById(medicineId)
                .orElseThrow(() -> new ResourceNotFoundException("Medicine not found"));

        // Remove existing entry for this medicine (dedup)
        recentlyViewedRepository.deleteByUserIdAndMedicineId(user.getId(), medicineId);

        RecentlyViewed rv = RecentlyViewed.builder()
                .user(user)
                .medicine(medicine)
                .build();
        recentlyViewedRepository.save(rv);
    }

    @Transactional(readOnly = true)
    public List<MedicineResponseDTO> getRecentlyViewed(String email) {
        User user = getUser(email);
        return recentlyViewedRepository
                .findByUserIdOrderByViewedAtDesc(user.getId(), PageRequest.of(0, 10))
                .stream()
                .map(rv -> medicineMapper.toDto(rv.getMedicine()))
                .collect(Collectors.toList());
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }
}
