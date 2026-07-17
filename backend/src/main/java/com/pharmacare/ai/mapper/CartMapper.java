package com.pharmacare.ai.mapper;

import com.pharmacare.ai.dto.CartDTO;
import com.pharmacare.ai.dto.CartItemDTO;
import com.pharmacare.ai.entity.Cart;
import com.pharmacare.ai.entity.CartItem;
import com.pharmacare.ai.entity.Medicine;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.stream.Collectors;

@Component
public class CartMapper {

    public CartDTO toDto(Cart cart) {
        if (cart == null) return null;

        List<CartItemDTO> itemDTOs = cart.getItems().stream()
                .map(this::toItemDto)
                .collect(Collectors.toList());

        BigDecimal subtotal = itemDTOs.stream()
                .map(CartItemDTO::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // For simplicity, totalDiscount is already factored into item subtotals (using discounted price).
        // Let's also expose it if needed, but for now we'll just set it based on original vs discounted difference
        BigDecimal totalOriginalPrice = itemDTOs.stream()
                .map(item -> item.getOriginalPrice().multiply(BigDecimal.valueOf(item.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        BigDecimal totalDiscount = totalOriginalPrice.subtract(subtotal);

        // Simple delivery charge logic: $10 if subtotal < $50, else Free ($0)
        BigDecimal deliveryCharge = subtotal.compareTo(BigDecimal.valueOf(50)) < 0 && subtotal.compareTo(BigDecimal.ZERO) > 0
                ? BigDecimal.valueOf(10.00) 
                : BigDecimal.ZERO;

        BigDecimal grandTotal = subtotal.add(deliveryCharge);

        return CartDTO.builder()
                .id(cart.getId())
                .userId(cart.getUser().getId())
                .items(itemDTOs)
                .subtotal(subtotal)
                .totalDiscount(totalDiscount)
                .deliveryCharge(deliveryCharge)
                .grandTotal(grandTotal)
                .build();
    }

    public CartItemDTO toItemDto(CartItem item) {
        if (item == null) return null;

        Medicine medicine = item.getMedicine();
        BigDecimal discountedPrice = medicine.getPrice();
        
        if (medicine.getDiscount() != null && medicine.getDiscount().compareTo(BigDecimal.ZERO) > 0) {
            BigDecimal discountAmount = medicine.getPrice()
                    .multiply(medicine.getDiscount())
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
            discountedPrice = medicine.getPrice().subtract(discountAmount).setScale(2, RoundingMode.HALF_UP);
        }

        return CartItemDTO.builder()
                .id(item.getId())
                .medicineId(medicine.getId())
                .medicineName(medicine.getMedicineName())
                .imageUrl(medicine.getImageUrl())
                .originalPrice(medicine.getPrice())
                .discountedPrice(discountedPrice)
                .quantity(item.getQuantity())
                .subtotal(item.getSubtotal())
                .stockAvailable(medicine.getStock())
                .prescriptionRequired(medicine.getPrescriptionRequired())
                .build();
    }
}
