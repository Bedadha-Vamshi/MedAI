package com.pharmacare.ai.service;

import com.pharmacare.ai.dto.OfferDTO;
import com.pharmacare.ai.dto.OfferRequestDTO;
import java.util.List;

public interface OfferService {
    OfferDTO create(OfferRequestDTO dto);
    OfferDTO update(Long id, OfferRequestDTO dto);
    void delete(Long id);
    List<OfferDTO> getAll();
    List<OfferDTO> getActiveOffers();
    OfferDTO getById(Long id);
}
