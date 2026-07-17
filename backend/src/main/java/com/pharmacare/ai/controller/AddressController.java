package com.pharmacare.ai.controller;

import com.pharmacare.ai.dto.AddressDTO;
import com.pharmacare.ai.dto.AddressRequestDTO;
import com.pharmacare.ai.service.AddressService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/addresses")
@RequiredArgsConstructor
public class AddressController {

    private final AddressService addressService;

    @GetMapping
    public ResponseEntity<List<AddressDTO>> getAll(Authentication auth) {
        return ResponseEntity.ok(addressService.getAddresses(auth.getName()));
    }

    @PostMapping
    public ResponseEntity<AddressDTO> add(@Valid @RequestBody AddressRequestDTO dto, Authentication auth) {
        return ResponseEntity.ok(addressService.addAddress(auth.getName(), dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<AddressDTO> update(
            @PathVariable Long id,
            @Valid @RequestBody AddressRequestDTO dto,
            Authentication auth) {
        return ResponseEntity.ok(addressService.updateAddress(auth.getName(), id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id, Authentication auth) {
        addressService.deleteAddress(auth.getName(), id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/default")
    public ResponseEntity<AddressDTO> setDefault(@PathVariable Long id, Authentication auth) {
        return ResponseEntity.ok(addressService.setDefault(auth.getName(), id));
    }
}
