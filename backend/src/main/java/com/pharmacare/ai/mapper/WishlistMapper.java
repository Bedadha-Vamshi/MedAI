package com.pharmacare.ai.mapper;

import com.pharmacare.ai.dto.WishlistDTO;
import com.pharmacare.ai.entity.Medicine;
import com.pharmacare.ai.entity.Wishlist;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Component
public class WishlistMapper {

    public WishlistDTO toDto(Wishlist wishlist) {
        if (wishlist == null) return null;

        Medicine medicine = wishlist.getMedicine();
        BigDecimal discountedPrice = medicine.getPrice();
        
        if (medicine.getDiscount() != null && medicine.getDiscount().compareTo(BigDecimal.ZERO) > 0) {
            BigDecimal discountAmount = medicine.getPrice()
                    .multiply(medicine.getDiscount())
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
            discountedPrice = medicine.getPrice().subtract(discountAmount).setScale(2, RoundingMode.HALF_UP);
        }

        return WishlistDTO.builder()
                .id(wishlist.getId())
                .medicineId(medicine.getId())
                .medicineName(medicine.getMedicineName())
                .imageUrl(medicine.getImageUrl())
                .price(medicine.getPrice())
                .discountedPrice(discountedPrice)
                .stockAvailable(medicine.getStock())
                .addedAt(wishlist.getCreatedAt() != null ? wishlist.getCreatedAt().toString() : null)
                .build();
    }
}
