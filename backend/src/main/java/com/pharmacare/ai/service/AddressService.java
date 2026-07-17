package com.pharmacare.ai.service;

import com.pharmacare.ai.dto.AddressDTO;
import com.pharmacare.ai.dto.AddressRequestDTO;
import java.util.List;

public interface AddressService {
    AddressDTO addAddress(String email, AddressRequestDTO dto);
    AddressDTO updateAddress(String email, Long id, AddressRequestDTO dto);
    void deleteAddress(String email, Long id);
    List<AddressDTO> getAddresses(String email);
    AddressDTO setDefault(String email, Long id);
}
