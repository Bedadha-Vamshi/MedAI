package com.pharmacare.ai.controller;

import com.pharmacare.ai.dto.MedicineResponseDTO;
import com.pharmacare.ai.service.RecentlyViewedService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/recently-viewed")
@RequiredArgsConstructor
public class RecentlyViewedController {

    private final RecentlyViewedService recentlyViewedService;

    @GetMapping
    public ResponseEntity<List<MedicineResponseDTO>> getRecentlyViewed(Authentication auth) {
        return ResponseEntity.ok(recentlyViewedService.getRecentlyViewed(auth.getName()));
    }

    @PostMapping("/{medicineId}")
    public ResponseEntity<Void> track(@PathVariable Long medicineId, Authentication auth) {
        recentlyViewedService.track(auth.getName(), medicineId);
        return ResponseEntity.ok().build();
    }
}
