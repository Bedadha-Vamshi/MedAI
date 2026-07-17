package com.pharmacare.ai.controller;

import com.pharmacare.ai.dto.TrackingDTO;
import com.pharmacare.ai.service.DeliveryTrackingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/orders")
@RequiredArgsConstructor
public class DeliveryTrackingController {

    private final DeliveryTrackingService deliveryTrackingService;

    @GetMapping("/{orderId}/tracking")
    public ResponseEntity<TrackingDTO> getTracking(@PathVariable Long orderId, Authentication auth) {
        return ResponseEntity.ok(deliveryTrackingService.getTracking(auth.getName(), orderId));
    }
}
