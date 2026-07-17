package com.pharmacare.ai.service;

import com.pharmacare.ai.dto.CouponDTO;
import com.pharmacare.ai.dto.CouponRequestDTO;
import com.pharmacare.ai.dto.CouponValidateDTO;
import com.pharmacare.ai.entity.Coupon;
import com.pharmacare.ai.exception.BadRequestException;
import com.pharmacare.ai.exception.ResourceNotFoundException;
import com.pharmacare.ai.repository.CouponRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CouponServiceImpl implements CouponService {

    private final CouponRepository couponRepository;

    @Override
    @Transactional
    public CouponDTO create(CouponRequestDTO dto) {
        if (couponRepository.existsByCouponCodeIgnoreCase(dto.getCouponCode())) {
            throw new BadRequestException("Coupon code already exists: " + dto.getCouponCode());
        }
        Coupon coupon = Coupon.builder()
                .couponCode(dto.getCouponCode().toUpperCase())
                .description(dto.getDescription())
                .discountType(dto.getDiscountType())
                .discountValue(dto.getDiscountValue())
                .minimumOrderAmount(dto.getMinimumOrderAmount() != null ? dto.getMinimumOrderAmount() : BigDecimal.ZERO)
                .maximumDiscount(dto.getMaximumDiscount())
                .startDate(dto.getStartDate())
                .expiryDate(dto.getExpiryDate())
                .usageLimit(dto.getUsageLimit())
                .status(dto.getStatus() != null ? dto.getStatus() : "ACTIVE")
                .build();
        return toDTO(couponRepository.save(coupon));
    }

    @Override
    @Transactional
    public CouponDTO update(Long id, CouponRequestDTO dto) {
        Coupon coupon = getCoupon(id);
        if (dto.getDescription() != null)       coupon.setDescription(dto.getDescription());
        if (dto.getDiscountType() != null)      coupon.setDiscountType(dto.getDiscountType());
        if (dto.getDiscountValue() != null)     coupon.setDiscountValue(dto.getDiscountValue());
        if (dto.getMinimumOrderAmount() != null) coupon.setMinimumOrderAmount(dto.getMinimumOrderAmount());
        if (dto.getMaximumDiscount() != null)   coupon.setMaximumDiscount(dto.getMaximumDiscount());
        if (dto.getStartDate() != null)         coupon.setStartDate(dto.getStartDate());
        if (dto.getExpiryDate() != null)        coupon.setExpiryDate(dto.getExpiryDate());
        if (dto.getUsageLimit() != null)        coupon.setUsageLimit(dto.getUsageLimit());
        if (dto.getStatus() != null)            coupon.setStatus(dto.getStatus());
        return toDTO(couponRepository.save(coupon));
    }

    @Override
    @Transactional
    public void delete(Long id) {
        couponRepository.delete(getCoupon(id));
    }

    @Override
    public List<CouponDTO> getAll() {
        return couponRepository.findAll().stream().map(this::toDTO).collect(Collectors.toList());
    }

    @Override
    public CouponDTO getById(Long id) {
        return toDTO(getCoupon(id));
    }

    @Override
    public CouponDTO validate(CouponValidateDTO dto) {
        Coupon coupon = couponRepository.findByCouponCodeIgnoreCase(dto.getCouponCode())
                .orElseThrow(() -> new BadRequestException("Invalid coupon code."));

        // Status
        if (!"ACTIVE".equalsIgnoreCase(coupon.getStatus())) {
            throw new BadRequestException("This coupon is no longer active.");
        }
        // Expiry
        if (coupon.getExpiryDate() != null && coupon.getExpiryDate().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("This coupon has expired.");
        }
        // Start date
        if (coupon.getStartDate() != null && coupon.getStartDate().isAfter(LocalDateTime.now())) {
            throw new BadRequestException("This coupon is not yet valid.");
        }
        // Usage limit
        if (coupon.getUsageLimit() != null && coupon.getUsedCount() >= coupon.getUsageLimit()) {
            throw new BadRequestException("This coupon has reached its usage limit.");
        }
        // Minimum order
        if (dto.getOrderAmount().compareTo(coupon.getMinimumOrderAmount()) < 0) {
            throw new BadRequestException("Minimum order amount of ₹" + coupon.getMinimumOrderAmount() + " required.");
        }

        // Calculate discount
        BigDecimal discountAmount;
        if ("PERCENTAGE".equalsIgnoreCase(coupon.getDiscountType())) {
            discountAmount = dto.getOrderAmount()
                    .multiply(coupon.getDiscountValue())
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        } else {
            discountAmount = coupon.getDiscountValue();
        }

        // Cap at max discount
        if (coupon.getMaximumDiscount() != null && discountAmount.compareTo(coupon.getMaximumDiscount()) > 0) {
            discountAmount = coupon.getMaximumDiscount();
        }
        // Can't discount more than order amount
        if (discountAmount.compareTo(dto.getOrderAmount()) > 0) {
            discountAmount = dto.getOrderAmount();
        }

        BigDecimal finalAmount = dto.getOrderAmount().subtract(discountAmount).max(BigDecimal.ZERO);

        CouponDTO result = toDTO(coupon);
        result.setDiscountAmount(discountAmount);
        result.setFinalAmount(finalAmount);
        return result;
    }

    private Coupon getCoupon(Long id) {
        return couponRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Coupon not found: " + id));
    }

    private CouponDTO toDTO(Coupon c) {
        return CouponDTO.builder()
                .id(c.getId())
                .couponCode(c.getCouponCode())
                .description(c.getDescription())
                .discountType(c.getDiscountType())
                .discountValue(c.getDiscountValue())
                .minimumOrderAmount(c.getMinimumOrderAmount())
                .maximumDiscount(c.getMaximumDiscount())
                .startDate(c.getStartDate())
                .expiryDate(c.getExpiryDate())
                .usageLimit(c.getUsageLimit())
                .usedCount(c.getUsedCount())
                .status(c.getStatus())
                .createdAt(c.getCreatedAt())
                .build();
    }
}
