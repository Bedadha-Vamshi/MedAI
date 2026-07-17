package com.pharmacare.ai.service;

import com.pharmacare.ai.dto.CartDTO;

public interface CartService {
    CartDTO getCart(String email);
    CartDTO addToCart(String email, Long medicineId, int quantity);
    CartDTO updateQuantity(String email, Long medicineId, int quantity);
    CartDTO removeFromCart(String email, Long medicineId);
    void clearCart(String email);
}
