package com.pharmacare.ai.service;

import com.pharmacare.ai.dto.ReviewDTO;
import com.pharmacare.ai.dto.ReviewRequestDTO;
import com.pharmacare.ai.entity.*;
import com.pharmacare.ai.exception.BadRequestException;
import com.pharmacare.ai.exception.ResourceNotFoundException;
import com.pharmacare.ai.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReviewServiceImpl implements ReviewService {

    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;
    private final MedicineRepository medicineRepository;
    private final OrderRepository orderRepository;

    @Override
    @Transactional
    public ReviewDTO createReview(String email, Long medicineId, ReviewRequestDTO dto) {
        User user = getUser(email);
        Medicine medicine = getMedicine(medicineId);

        if (reviewRepository.existsByUserIdAndMedicineId(user.getId(), medicineId)) {
            throw new BadRequestException("You have already reviewed this medicine.");
        }
        if (dto.getRating() < 1 || dto.getRating() > 5) {
            throw new BadRequestException("Rating must be between 1 and 5.");
        }

        boolean verified = isVerifiedPurchaser(email, medicineId);
        if (!verified) {
            throw new BadRequestException("Only verified purchasers can submit a review.");
        }

        Review review = Review.builder()
                .user(user)
                .medicine(medicine)
                .rating(dto.getRating())
                .title(dto.getTitle())
                .review(dto.getReview())
                .verifiedPurchase(true)
                .build();

        return toDTO(reviewRepository.save(review));
    }

    @Override
    @Transactional
    public ReviewDTO updateReview(String email, Long reviewId, ReviewRequestDTO dto) {
        User user = getUser(email);
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found"));

        if (!review.getUser().getId().equals(user.getId())
                && !Role.ADMIN.equals(user.getRole())) {
            throw new BadRequestException("You can only edit your own reviews.");
        }
        if (dto.getRating() != null) {
            if (dto.getRating() < 1 || dto.getRating() > 5)
                throw new BadRequestException("Rating must be between 1 and 5.");
            review.setRating(dto.getRating());
        }
        if (dto.getTitle() != null)  review.setTitle(dto.getTitle());
        if (dto.getReview() != null) review.setReview(dto.getReview());

        return toDTO(reviewRepository.save(review));
    }

    @Override
    @Transactional
    public void deleteReview(String email, Long reviewId) {
        User user = getUser(email);
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found"));

        if (!review.getUser().getId().equals(user.getId())
                && !Role.ADMIN.equals(user.getRole())) {
            throw new BadRequestException("You can only delete your own reviews.");
        }
        reviewRepository.delete(review);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ReviewDTO> getReviewsByMedicine(Long medicineId, Pageable pageable) {
        return reviewRepository.findByMedicineId(medicineId, pageable).map(this::toDTO);
    }

    @Override
    @Transactional(readOnly = true)
    public ReviewDTO getMedicineRatingSummary(Long medicineId) {
        Double avg = reviewRepository.findAverageRatingByMedicineId(medicineId);
        long total = reviewRepository.countByMedicineId(medicineId);
        List<Object[]> distRaw = reviewRepository.findRatingDistributionByMedicineId(medicineId);

        Map<Integer, Long> distribution = new HashMap<>();
        for (int i = 1; i <= 5; i++) distribution.put(i, 0L);
        for (Object[] row : distRaw) {
            distribution.put((Integer) row[0], (Long) row[1]);
        }

        return ReviewDTO.builder()
                .medicineId(medicineId)
                .averageRating(avg != null ? Math.round(avg * 10.0) / 10.0 : 0.0)
                .totalReviews(total)
                .ratingDistribution(distribution)
                .build();
    }

    @Override
    public boolean hasUserReviewedMedicine(String email, Long medicineId) {
        User user = getUser(email);
        return reviewRepository.existsByUserIdAndMedicineId(user.getId(), medicineId);
    }

    @Override
    public boolean isVerifiedPurchaser(String email, Long medicineId) {
        User user = getUser(email);
        return orderRepository.findAll().stream()
                .filter(o -> o.getUser().getId().equals(user.getId()))
                .filter(o -> !"CANCELLED".equalsIgnoreCase(o.getOrderStatus()))
                .anyMatch(o -> o.getOrderItems().stream()
                        .anyMatch(oi -> oi.getMedicine().getId().equals(medicineId)));
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private Medicine getMedicine(Long id) {
        return medicineRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Medicine not found"));
    }

    private ReviewDTO toDTO(Review r) {
        return ReviewDTO.builder()
                .id(r.getId())
                .userId(r.getUser().getId())
                .userName(r.getUser().getFirstName() + " " + r.getUser().getLastName())
                .medicineId(r.getMedicine().getId())
                .medicineName(r.getMedicine().getMedicineName())
                .rating(r.getRating())
                .title(r.getTitle())
                .review(r.getReview())
                .verifiedPurchase(r.isVerifiedPurchase())
                .createdAt(r.getCreatedAt())
                .updatedAt(r.getUpdatedAt())
                .build();
    }
}
