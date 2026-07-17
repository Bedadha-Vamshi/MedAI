package com.pharmacare.ai.controller;

import com.pharmacare.ai.dto.ReviewDTO;
import com.pharmacare.ai.dto.ReviewRequestDTO;
import com.pharmacare.ai.service.ReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;

    @GetMapping("/medicine/{medicineId}")
    public ResponseEntity<Page<ReviewDTO>> getByMedicine(
            @PathVariable Long medicineId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        return ResponseEntity.ok(reviewService.getReviewsByMedicine(medicineId, pageable));
    }

    @GetMapping("/medicine/{medicineId}/summary")
    public ResponseEntity<ReviewDTO> getSummary(@PathVariable Long medicineId) {
        return ResponseEntity.ok(reviewService.getMedicineRatingSummary(medicineId));
    }

    @GetMapping("/medicine/{medicineId}/my-review")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Map<String, Object>> myReviewStatus(
            @PathVariable Long medicineId,
            Authentication auth) {
        boolean hasReviewed = reviewService.hasUserReviewedMedicine(auth.getName(), medicineId);
        boolean isVerified  = reviewService.isVerifiedPurchaser(auth.getName(), medicineId);
        return ResponseEntity.ok(Map.of("hasReviewed", hasReviewed, "isVerifiedPurchaser", isVerified));
    }

    @PostMapping("/medicine/{medicineId}")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ReviewDTO> create(
            @PathVariable Long medicineId,
            @Valid @RequestBody ReviewRequestDTO dto,
            Authentication auth) {
        return ResponseEntity.ok(reviewService.createReview(auth.getName(), medicineId, dto));
    }

    @PutMapping("/{reviewId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ReviewDTO> update(
            @PathVariable Long reviewId,
            @Valid @RequestBody ReviewRequestDTO dto,
            Authentication auth) {
        return ResponseEntity.ok(reviewService.updateReview(auth.getName(), reviewId, dto));
    }

    @DeleteMapping("/{reviewId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> delete(@PathVariable Long reviewId, Authentication auth) {
        reviewService.deleteReview(auth.getName(), reviewId);
        return ResponseEntity.noContent().build();
    }
}
