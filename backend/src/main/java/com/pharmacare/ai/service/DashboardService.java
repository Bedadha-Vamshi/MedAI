package com.pharmacare.ai.service;

import com.pharmacare.ai.dto.DashboardStatsDTO;

public interface DashboardService {
    DashboardStatsDTO getDashboardStats(String email);
}
