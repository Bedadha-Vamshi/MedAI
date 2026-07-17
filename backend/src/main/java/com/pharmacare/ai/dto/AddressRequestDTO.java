package com.pharmacare.ai.dto;

import jakarta.validation.constraints.*;
import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class AddressRequestDTO {
    @NotBlank @Size(max = 100)
    private String fullName;

    @NotBlank @Pattern(regexp = "^[+]?[0-9]{10,15}$", message = "Invalid phone number")
    private String phone;

    @Size(max = 50)
    private String houseNumber;

    @NotBlank @Size(max = 200)
    private String street;

    @Size(max = 100)
    private String landmark;

    @NotBlank @Size(max = 100)
    private String city;

    @NotBlank @Size(max = 100)
    private String state;

    @Size(max = 100)
    private String country;

    @NotBlank @Pattern(regexp = "^[0-9]{6}$", message = "Postal code must be 6 digits")
    private String postalCode;

    private String addressType; // HOME | OFFICE | OTHER

    private boolean isDefault;
}
