package com.pharmacare.ai.controller;

import com.pharmacare.ai.dto.DashboardStatsDTO;
import com.pharmacare.ai.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
public class AdminDashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardStatsDTO> getDashboard(Authentication authentication) {
        return ResponseEntity.ok(dashboardService.getDashboardStats(authentication.getName()));
    }
}
