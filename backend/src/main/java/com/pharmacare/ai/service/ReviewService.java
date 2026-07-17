package com.pharmacare.ai.service;

import com.pharmacare.ai.dto.ReviewDTO;
import com.pharmacare.ai.dto.ReviewRequestDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface ReviewService {
    ReviewDTO createReview(String email, Long medicineId, ReviewRequestDTO dto);
    ReviewDTO updateReview(String email, Long reviewId, ReviewRequestDTO dto);
    void deleteReview(String email, Long reviewId);
    Page<ReviewDTO> getReviewsByMedicine(Long medicineId, Pageable pageable);
    ReviewDTO getMedicineRatingSummary(Long medicineId);
    boolean hasUserReviewedMedicine(String email, Long medicineId);
    boolean isVerifiedPurchaser(String email, Long medicineId);
}
