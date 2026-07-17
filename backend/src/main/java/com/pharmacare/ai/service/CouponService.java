package com.pharmacare.ai.service;

import com.pharmacare.ai.dto.CouponDTO;
import com.pharmacare.ai.dto.CouponRequestDTO;
import com.pharmacare.ai.dto.CouponValidateDTO;
import java.util.List;

public interface CouponService {
    CouponDTO create(CouponRequestDTO dto);
    CouponDTO update(Long id, CouponRequestDTO dto);
    void delete(Long id);
    List<CouponDTO> getAll();
    CouponDTO getById(Long id);
    CouponDTO validate(CouponValidateDTO dto);
}
