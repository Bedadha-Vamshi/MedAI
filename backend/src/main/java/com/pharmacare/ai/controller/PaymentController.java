package com.pharmacare.ai.controller;

import com.pharmacare.ai.dto.PaymentDTO;
import com.pharmacare.ai.dto.PaymentVerifyDTO;
import com.pharmacare.ai.service.PaymentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/payment")
@RequiredArgsConstructor
@Tag(name = "Payment Management API", description = "Operations for Stripe and Razorpay checkouts, verification webhooks, and refunds")
@PreAuthorize("isAuthenticated()")
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/create")
    @Operation(summary = "Initialize a payment session", description = "Generates a transaction id and client secret for checkout elements")
    public ResponseEntity<PaymentDTO> createSession(
            @RequestParam Long orderId,
            @RequestParam(defaultValue = "STRIPE") String gateway,
            Authentication auth) {
        return ResponseEntity.ok(paymentService.createPaymentSession(auth.getName(), orderId, gateway));
    }

    @PostMapping("/verify")
    @Operation(summary = "Verify transaction webhook/response", description = "Checks gateway status signature and confirms/fails order payment state")
    public ResponseEntity<PaymentDTO> verify(
            @Valid @RequestBody PaymentVerifyDTO dto,
            Authentication auth) {
        return ResponseEntity.ok(paymentService.verifyPayment(auth.getName(), dto));
    }

    @PostMapping("/refund")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Refund transaction (Admin only)", description = "Reverts full invoice value back to original payment card reference")
    public ResponseEntity<PaymentDTO> refund(
            @RequestParam Long orderId,
            Authentication auth) {
        return ResponseEntity.ok(paymentService.processRefund(auth.getName(), orderId));
    }

    @GetMapping("/order/{orderId}")
    @Operation(summary = "Get transaction details", description = "Check transaction references for a specific order")
    public ResponseEntity<PaymentDTO> getDetails(
            @PathVariable Long orderId,
            Authentication auth) {
        return ResponseEntity.ok(paymentService.getPaymentDetails(auth.getName(), orderId));
    }
}
