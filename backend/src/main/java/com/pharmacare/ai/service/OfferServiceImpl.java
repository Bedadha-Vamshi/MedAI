package com.pharmacare.ai.service;

import com.pharmacare.ai.dto.OfferDTO;
import com.pharmacare.ai.dto.OfferRequestDTO;
import com.pharmacare.ai.entity.Offer;
import com.pharmacare.ai.exception.ResourceNotFoundException;
import com.pharmacare.ai.repository.OfferRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OfferServiceImpl implements OfferService {

    private final OfferRepository offerRepository;

    @Override
    @Transactional
    public OfferDTO create(OfferRequestDTO dto) {
        Offer offer = Offer.builder()
                .title(dto.getTitle())
                .description(dto.getDescription())
                .discountPercentage(dto.getDiscountPercentage())
                .bannerImage(dto.getBannerImage())
                .startDate(dto.getStartDate())
                .endDate(dto.getEndDate())
                .status(dto.getStatus() != null ? dto.getStatus() : "ACTIVE")
                .build();
        return toDTO(offerRepository.save(offer));
    }

    @Override
    @Transactional
    public OfferDTO update(Long id, OfferRequestDTO dto) {
        Offer offer = getOffer(id);
        if (dto.getTitle() != null)              offer.setTitle(dto.getTitle());
        if (dto.getDescription() != null)        offer.setDescription(dto.getDescription());
        if (dto.getDiscountPercentage() != null) offer.setDiscountPercentage(dto.getDiscountPercentage());
        if (dto.getBannerImage() != null)        offer.setBannerImage(dto.getBannerImage());
        if (dto.getStartDate() != null)          offer.setStartDate(dto.getStartDate());
        if (dto.getEndDate() != null)            offer.setEndDate(dto.getEndDate());
        if (dto.getStatus() != null)             offer.setStatus(dto.getStatus());
        return toDTO(offerRepository.save(offer));
    }

    @Override
    @Transactional
    public void delete(Long id) {
        offerRepository.delete(getOffer(id));
    }

    @Override
    public List<OfferDTO> getAll() {
        return offerRepository.findAll().stream().map(this::toDTO).collect(Collectors.toList());
    }

    @Override
    public List<OfferDTO> getActiveOffers() {
        return offerRepository.findActiveOffers(LocalDateTime.now()).stream()
                .map(this::toDTO).collect(Collectors.toList());
    }

    @Override
    public OfferDTO getById(Long id) {
        return toDTO(getOffer(id));
    }

    private Offer getOffer(Long id) {
        return offerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Offer not found: " + id));
    }

    private OfferDTO toDTO(Offer o) {
        return OfferDTO.builder()
                .id(o.getId())
                .title(o.getTitle())
                .description(o.getDescription())
                .discountPercentage(o.getDiscountPercentage())
                .bannerImage(o.getBannerImage())
                .startDate(o.getStartDate())
                .endDate(o.getEndDate())
                .status(o.getStatus())
                .createdAt(o.getCreatedAt())
                .build();
    }
}
