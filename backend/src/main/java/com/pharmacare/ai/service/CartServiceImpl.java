package com.pharmacare.ai.service;

import com.pharmacare.ai.dto.CartDTO;
import com.pharmacare.ai.entity.Cart;
import com.pharmacare.ai.entity.CartItem;
import com.pharmacare.ai.entity.Medicine;
import com.pharmacare.ai.entity.User;
import com.pharmacare.ai.exception.BadRequestException;
import com.pharmacare.ai.exception.ResourceNotFoundException;
import com.pharmacare.ai.mapper.CartMapper;
import com.pharmacare.ai.repository.CartItemRepository;
import com.pharmacare.ai.repository.CartRepository;
import com.pharmacare.ai.repository.MedicineRepository;
import com.pharmacare.ai.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CartServiceImpl implements CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final UserRepository userRepository;
    private final MedicineRepository medicineRepository;
    private final CartMapper cartMapper;

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));
    }

    private Cart getOrCreateCart(User user) {
        return cartRepository.findByUser(user).orElseGet(() -> {
            Cart newCart = Cart.builder().user(user).build();
            return cartRepository.save(newCart);
        });
    }

    private BigDecimal getDiscountedPrice(Medicine medicine) {
        BigDecimal discountedPrice = medicine.getPrice();
        if (medicine.getDiscount() != null && medicine.getDiscount().compareTo(BigDecimal.ZERO) > 0) {
            BigDecimal discountAmount = medicine.getPrice()
                    .multiply(medicine.getDiscount())
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
            discountedPrice = medicine.getPrice().subtract(discountAmount).setScale(2, RoundingMode.HALF_UP);
        }
        return discountedPrice;
    }

    @Override
    @Transactional
    public CartDTO getCart(String email) {
        User user = getUser(email);
        Cart cart = getOrCreateCart(user);
        return cartMapper.toDto(cart);
    }

    @Override
    @Transactional
    public CartDTO addToCart(String email, Long medicineId, int quantity) {
        if (quantity <= 0) {
            throw new BadRequestException("Quantity must be greater than zero.");
        }

        User user = getUser(email);
        Cart cart = getOrCreateCart(user);
        Medicine medicine = medicineRepository.findById(medicineId)
                .orElseThrow(() -> new ResourceNotFoundException("Medicine not found with id: " + medicineId));

        if (medicine.getStock() < quantity) {
            throw new BadRequestException("Not enough stock for medicine: " + medicine.getMedicineName());
        }

        Optional<CartItem> existingItem = cartItemRepository.findByCartIdAndMedicineId(cart.getId(), medicineId);

        if (existingItem.isPresent()) {
            CartItem item = existingItem.get();
            int newQuantity = item.getQuantity() + quantity;
            if (medicine.getStock() < newQuantity) {
                throw new BadRequestException("Not enough stock to add more of: " + medicine.getMedicineName());
            }
            item.setQuantity(newQuantity);
            item.setUnitPrice(getDiscountedPrice(medicine));
            item.updateSubtotal();
            cartItemRepository.save(item);
        } else {
            CartItem newItem = CartItem.builder()
                    .cart(cart)
                    .medicine(medicine)
                    .quantity(quantity)
                    .unitPrice(getDiscountedPrice(medicine))
                    .build();
            newItem.updateSubtotal();
            cart.getItems().add(newItem);
        }

        cart = cartRepository.save(cart);
        return cartMapper.toDto(cart);
    }

    @Override
    @Transactional
    public CartDTO updateQuantity(String email, Long medicineId, int quantity) {
        if (quantity <= 0) {
            return removeFromCart(email, medicineId);
        }

        User user = getUser(email);
        Cart cart = getOrCreateCart(user);
        CartItem item = cartItemRepository.findByCartIdAndMedicineId(cart.getId(), medicineId)
                .orElseThrow(() -> new ResourceNotFoundException("Item not found in cart."));

        Medicine medicine = item.getMedicine();
        if (medicine.getStock() < quantity) {
            throw new BadRequestException("Not enough stock for medicine: " + medicine.getMedicineName());
        }

        item.setQuantity(quantity);
        item.setUnitPrice(getDiscountedPrice(medicine));
        item.updateSubtotal();
        cartItemRepository.save(item);

        return cartMapper.toDto(cartRepository.findById(cart.getId()).get());
    }

    @Override
    @Transactional
    public CartDTO removeFromCart(String email, Long medicineId) {
        User user = getUser(email);
        Cart cart = getOrCreateCart(user);
        CartItem item = cartItemRepository.findByCartIdAndMedicineId(cart.getId(), medicineId)
                .orElseThrow(() -> new ResourceNotFoundException("Item not found in cart."));

        cart.getItems().remove(item);
        cartItemRepository.delete(item);

        return cartMapper.toDto(cartRepository.save(cart));
    }

    @Override
    @Transactional
    public void clearCart(String email) {
        User user = getUser(email);
        Cart cart = getOrCreateCart(user);
        cart.getItems().clear();
        cartRepository.save(cart);
    }
}
