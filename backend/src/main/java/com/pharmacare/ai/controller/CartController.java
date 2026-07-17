package com.pharmacare.ai.controller;

import com.pharmacare.ai.dto.CartDTO;
import com.pharmacare.ai.service.CartService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    @GetMapping
    public ResponseEntity<CartDTO> getCart(Authentication authentication) {
        return ResponseEntity.ok(cartService.getCart(authentication.getName()));
    }

    @PostMapping("/add/{medicineId}")
    public ResponseEntity<CartDTO> addToCart(
            Authentication authentication,
            @PathVariable Long medicineId,
            @RequestParam(defaultValue = "1") int quantity) {
        return ResponseEntity.ok(cartService.addToCart(authentication.getName(), medicineId, quantity));
    }

    @PutMapping("/update/{medicineId}")
    public ResponseEntity<CartDTO> updateQuantity(
            Authentication authentication,
            @PathVariable Long medicineId,
            @RequestParam int quantity) {
        return ResponseEntity.ok(cartService.updateQuantity(authentication.getName(), medicineId, quantity));
    }

    @DeleteMapping("/remove/{medicineId}")
    public ResponseEntity<CartDTO> removeFromCart(
            Authentication authentication,
            @PathVariable Long medicineId) {
        return ResponseEntity.ok(cartService.removeFromCart(authentication.getName(), medicineId));
    }

    @DeleteMapping("/clear")
    public ResponseEntity<Void> clearCart(Authentication authentication) {
        cartService.clearCart(authentication.getName());
        return ResponseEntity.noContent().build();
    }
}
