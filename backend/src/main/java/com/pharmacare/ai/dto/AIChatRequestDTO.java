package com.pharmacare.ai.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class AIChatRequestDTO {
    private Long conversationId;

    @NotBlank(message = "Message content cannot be blank")
    private String message;
}
