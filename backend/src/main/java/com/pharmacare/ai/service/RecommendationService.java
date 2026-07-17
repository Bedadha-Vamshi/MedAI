package com.pharmacare.ai.service;

import com.pharmacare.ai.dto.RecommendationDTO;
import com.pharmacare.ai.entity.*;
import com.pharmacare.ai.exception.ResourceNotFoundException;
import com.pharmacare.ai.mapper.MedicineMapper;
import com.pharmacare.ai.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RecommendationService {

    private final MedicineRepository medicineRepository;
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;
    private final WishlistRepository wishlistRepository;

    @Transactional(readOnly = true)
    public List<RecommendationDTO> getRecommendations(String email, Long medicineId) {
        User user = getUser(email);
        Set<Long> seen = new LinkedHashSet<>();
        List<RecommendationDTO> result = new ArrayList<>();

        // 1. Same category recommendations
        if (medicineId != null) {
            medicineRepository.findById(medicineId).ifPresent(m -> {
                medicineRepository.findAll().stream()
                        .filter(med -> med.getCategory() != null
                                && med.getCategory().getId().equals(m.getCategory().getId())
                                && !med.getId().equals(medicineId)
                                && "ACTIVE".equalsIgnoreCase(med.getStatus())
                                && med.getStock() > 0
                                && seen.add(med.getId()))
                        .limit(4)
                        .forEach(med -> result.add(toDTO(med, "Similar Category")));
            });
        }

        // 2. Based on wishlist category
        wishlistRepository.findByUserId(user.getId()).stream()
                .filter(w -> w.getMedicine() != null && w.getMedicine().getCategory() != null)
                .flatMap(w -> medicineRepository.findAll().stream()
                        .filter(med -> med.getCategory() != null
                                && med.getCategory().getId().equals(w.getMedicine().getCategory().getId())
                                && !med.getId().equals(w.getMedicine().getId())
                                && "ACTIVE".equalsIgnoreCase(med.getStatus())
                                && med.getStock() > 0
                                && seen.add(med.getId())))
                .limit(4)
                .forEach(med -> result.add(toDTO(med, "Based on Wishlist")));

        // 3. Based on purchase history
        orderRepository.findAll().stream()
                .filter(o -> o.getUser().getId().equals(user.getId())
                        && !"CANCELLED".equalsIgnoreCase(o.getOrderStatus()))
                .flatMap(o -> o.getOrderItems().stream())
                .filter(oi -> oi.getMedicine() != null && oi.getMedicine().getCategory() != null)
                .flatMap(oi -> medicineRepository.findAll().stream()
                        .filter(med -> med.getCategory() != null
                                && med.getCategory().getId().equals(oi.getMedicine().getCategory().getId())
                                && "ACTIVE".equalsIgnoreCase(med.getStatus())
                                && med.getStock() > 0
                                && seen.add(med.getId())))
                .limit(4)
                .forEach(med -> result.add(toDTO(med, "Based on Purchase History")));

        // 4. Top sellers (all orders - most ordered medicines)
        Map<Long, Integer> soldCount = orderRepository.findAll().stream()
                .filter(o -> !"CANCELLED".equalsIgnoreCase(o.getOrderStatus()))
                .flatMap(o -> o.getOrderItems().stream())
                .collect(Collectors.groupingBy(
                        oi -> oi.getMedicine().getId(),
                        Collectors.summingInt(OrderItem::getQuantity)));

        soldCount.entrySet().stream()
                .sorted(Map.Entry.<Long, Integer>comparingByValue().reversed())
                .map(e -> medicineRepository.findById(e.getKey()).orElse(null))
                .filter(med -> med != null
                        && "ACTIVE".equalsIgnoreCase(med.getStatus())
                        && med.getStock() > 0
                        && seen.add(med.getId()))
                .limit(4)
                .forEach(med -> result.add(toDTO(med, "Top Seller")));

        // 5. New arrivals (recently added, stock > 0)
        medicineRepository.findAll().stream()
                .filter(med -> "ACTIVE".equalsIgnoreCase(med.getStatus())
                        && med.getStock() > 0
                        && seen.add(med.getId()))
                .sorted(Comparator.comparing(Medicine::getCreatedAt).reversed())
                .limit(4)
                .forEach(med -> result.add(toDTO(med, "New Arrival")));

        return result.stream().limit(20).collect(Collectors.toList());
    }

    private RecommendationDTO toDTO(Medicine m, String reason) {
        BigDecimal price = m.getPrice();
        BigDecimal disc = m.getDiscount() != null ? m.getDiscount() : BigDecimal.ZERO;
        BigDecimal discountedPrice = price.subtract(
                price.multiply(disc).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP)
        );
        return RecommendationDTO.builder()
                .id(m.getId())
                .medicineName(m.getMedicineName())
                .genericName(m.getGenericName())
                .manufacturer(m.getManufacturer())
                .categoryName(m.getCategory() != null ? m.getCategory().getName() : null)
                .price(m.getPrice())
                .discount(disc)
                .discountedPrice(discountedPrice)
                .stock(m.getStock())
                .imageUrl(m.getImageUrl())
                .reason(reason)
                .build();
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }
}
