package com.pharmacare.ai.controller;

import com.pharmacare.ai.dto.WishlistDTO;
import com.pharmacare.ai.service.WishlistService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/wishlist")
@RequiredArgsConstructor
public class WishlistController {

    private final WishlistService wishlistService;

    @GetMapping
    public ResponseEntity<List<WishlistDTO>> getWishlist(Authentication authentication) {
        return ResponseEntity.ok(wishlistService.getWishlist(authentication.getName()));
    }

    @PostMapping("/add/{medicineId}")
    public ResponseEntity<WishlistDTO> addToWishlist(
            Authentication authentication,
            @PathVariable Long medicineId) {
        return ResponseEntity.ok(wishlistService.addToWishlist(authentication.getName(), medicineId));
    }

    @DeleteMapping("/remove/{medicineId}")
    public ResponseEntity<Void> removeFromWishlist(
            Authentication authentication,
            @PathVariable Long medicineId) {
        wishlistService.removeFromWishlist(authentication.getName(), medicineId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/move-to-cart/{medicineId}")
    public ResponseEntity<Void> moveToCart(
            Authentication authentication,
            @PathVariable Long medicineId) {
        wishlistService.moveToCart(authentication.getName(), medicineId);
        return ResponseEntity.ok().build();
    }
}
