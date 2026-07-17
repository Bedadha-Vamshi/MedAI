package com.pharmacare.ai.service;

import com.pharmacare.ai.dto.WishlistDTO;
import java.util.List;

public interface WishlistService {
    List<WishlistDTO> getWishlist(String email);
    WishlistDTO addToWishlist(String email, Long medicineId);
    void removeFromWishlist(String email, Long medicineId);
    void moveToCart(String email, Long medicineId);
}
