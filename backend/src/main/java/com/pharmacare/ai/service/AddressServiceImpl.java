package com.pharmacare.ai.service;

import com.pharmacare.ai.dto.AddressDTO;
import com.pharmacare.ai.dto.AddressRequestDTO;
import com.pharmacare.ai.entity.Address;
import com.pharmacare.ai.entity.User;
import com.pharmacare.ai.exception.BadRequestException;
import com.pharmacare.ai.exception.ResourceNotFoundException;
import com.pharmacare.ai.repository.AddressRepository;
import com.pharmacare.ai.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AddressServiceImpl implements AddressService {

    private final AddressRepository addressRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public AddressDTO addAddress(String email, AddressRequestDTO dto) {
        User user = getUser(email);
        boolean hasDefault = addressRepository.findFirstByUserIdAndIsDefaultTrue(user.getId()).isPresent();

        if (dto.isDefault() && hasDefault) {
            addressRepository.clearOtherDefaults(user.getId(), -1L);
        }

        Address address = Address.builder()
                .user(user)
                .fullName(dto.getFullName())
                .phone(dto.getPhone())
                .houseNumber(dto.getHouseNumber())
                .street(dto.getStreet())
                .landmark(dto.getLandmark())
                .city(dto.getCity())
                .state(dto.getState())
                .country(dto.getCountry() != null ? dto.getCountry() : "India")
                .postalCode(dto.getPostalCode())
                .addressType(dto.getAddressType() != null ? dto.getAddressType() : "HOME")
                .isDefault(!hasDefault || dto.isDefault()) // First address is auto-default
                .build();

        return toDTO(addressRepository.save(address));
    }

    @Override
    @Transactional
    public AddressDTO updateAddress(String email, Long id, AddressRequestDTO dto) {
        User user = getUser(email);
        Address address = addressRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Address not found"));

        if (dto.getFullName() != null)    address.setFullName(dto.getFullName());
        if (dto.getPhone() != null)       address.setPhone(dto.getPhone());
        if (dto.getHouseNumber() != null) address.setHouseNumber(dto.getHouseNumber());
        if (dto.getStreet() != null)      address.setStreet(dto.getStreet());
        if (dto.getLandmark() != null)    address.setLandmark(dto.getLandmark());
        if (dto.getCity() != null)        address.setCity(dto.getCity());
        if (dto.getState() != null)       address.setState(dto.getState());
        if (dto.getCountry() != null)     address.setCountry(dto.getCountry());
        if (dto.getPostalCode() != null)  address.setPostalCode(dto.getPostalCode());
        if (dto.getAddressType() != null) address.setAddressType(dto.getAddressType());

        if (dto.isDefault() && !address.isDefault()) {
            addressRepository.clearOtherDefaults(user.getId(), id);
            address.setDefault(true);
        }

        return toDTO(addressRepository.save(address));
    }

    @Override
    @Transactional
    public void deleteAddress(String email, Long id) {
        User user = getUser(email);
        Address address = addressRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Address not found"));

        boolean wasDefault = address.isDefault();
        addressRepository.delete(address);

        // Promote first remaining address to default
        if (wasDefault) {
            List<Address> remaining = addressRepository.findByUserIdOrderByIsDefaultDescCreatedAtAsc(user.getId());
            if (!remaining.isEmpty()) {
                remaining.get(0).setDefault(true);
                addressRepository.save(remaining.get(0));
            }
        }
    }

    @Override
    @Transactional(readOnly = true)
    public List<AddressDTO> getAddresses(String email) {
        User user = getUser(email);
        return addressRepository.findByUserIdOrderByIsDefaultDescCreatedAtAsc(user.getId())
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public AddressDTO setDefault(String email, Long id) {
        User user = getUser(email);
        Address address = addressRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Address not found"));

        addressRepository.clearOtherDefaults(user.getId(), id);
        address.setDefault(true);
        return toDTO(addressRepository.save(address));
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private AddressDTO toDTO(Address a) {
        return AddressDTO.builder()
                .id(a.getId())
                .userId(a.getUser().getId())
                .fullName(a.getFullName())
                .phone(a.getPhone())
                .houseNumber(a.getHouseNumber())
                .street(a.getStreet())
                .landmark(a.getLandmark())
                .city(a.getCity())
                .state(a.getState())
                .country(a.getCountry())
                .postalCode(a.getPostalCode())
                .addressType(a.getAddressType())
                .isDefault(a.isDefault())
                .createdAt(a.getCreatedAt())
                .build();
    }
}
