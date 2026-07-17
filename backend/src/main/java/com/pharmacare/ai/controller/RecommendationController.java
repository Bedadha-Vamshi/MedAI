package com.pharmacare.ai.controller;

import com.pharmacare.ai.dto.RecommendationDTO;
import com.pharmacare.ai.service.RecommendationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/recommendations")
@RequiredArgsConstructor
public class RecommendationController {

    private final RecommendationService recommendationService;

    @GetMapping
    public ResponseEntity<List<RecommendationDTO>> getRecommendations(
            Authentication auth,
            @RequestParam(required = false) Long medicineId) {
        return ResponseEntity.ok(recommendationService.getRecommendations(auth.getName(), medicineId));
    }
}
