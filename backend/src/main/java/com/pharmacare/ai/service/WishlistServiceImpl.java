package com.pharmacare.ai.service;

import com.pharmacare.ai.dto.WishlistDTO;
import com.pharmacare.ai.entity.Medicine;
import com.pharmacare.ai.entity.User;
import com.pharmacare.ai.entity.Wishlist;
import com.pharmacare.ai.exception.BadRequestException;
import com.pharmacare.ai.exception.ResourceNotFoundException;
import com.pharmacare.ai.mapper.WishlistMapper;
import com.pharmacare.ai.repository.MedicineRepository;
import com.pharmacare.ai.repository.UserRepository;
import com.pharmacare.ai.repository.WishlistRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class WishlistServiceImpl implements WishlistService {

    private final WishlistRepository wishlistRepository;
    private final UserRepository userRepository;
    private final MedicineRepository medicineRepository;
    private final WishlistMapper wishlistMapper;
    private final CartService cartService;

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));
    }

    @Override
    @Transactional(readOnly = true)
    public List<WishlistDTO> getWishlist(String email) {
        User user = getUser(email);
        return wishlistRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(wishlistMapper::toDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public WishlistDTO addToWishlist(String email, Long medicineId) {
        User user = getUser(email);
        Medicine medicine = medicineRepository.findById(medicineId)
                .orElseThrow(() -> new ResourceNotFoundException("Medicine not found with id: " + medicineId));

        if (wishlistRepository.existsByUserIdAndMedicineId(user.getId(), medicineId)) {
            throw new BadRequestException("Medicine is already in wishlist.");
        }

        Wishlist wishlist = Wishlist.builder()
                .user(user)
                .medicine(medicine)
                .build();

        return wishlistMapper.toDto(wishlistRepository.save(wishlist));
    }

    @Override
    @Transactional
    public void removeFromWishlist(String email, Long medicineId) {
        User user = getUser(email);
        Wishlist wishlist = wishlistRepository.findByUserIdAndMedicineId(user.getId(), medicineId)
                .orElseThrow(() -> new ResourceNotFoundException("Item not found in wishlist."));
        wishlistRepository.delete(wishlist);
    }

    @Override
    @Transactional
    public void moveToCart(String email, Long medicineId) {
        removeFromWishlist(email, medicineId);
        cartService.addToCart(email, medicineId, 1);
    }
}
