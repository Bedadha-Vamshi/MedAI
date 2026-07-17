package com.pharmacare.ai.dto;

import lombok.*;
import java.time.LocalDateTime;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class AddressDTO {
    private Long id;
    private Long userId;
    private String fullName;
    private String phone;
    private String houseNumber;
    private String street;
    private String landmark;
    private String city;
    private String state;
    private String country;
    private String postalCode;
    private String addressType;
    private boolean isDefault;
    private LocalDateTime createdAt;

    public String getFormatted() {
        StringBuilder sb = new StringBuilder();
        if (houseNumber != null && !houseNumber.isBlank()) sb.append(houseNumber).append(", ");
        sb.append(street);
        if (landmark != null && !landmark.isBlank()) sb.append(", ").append(landmark);
        sb.append(", ").append(city).append(", ").append(state).append(" - ").append(postalCode);
        sb.append(", ").append(country);
        return sb.toString();
    }
}
