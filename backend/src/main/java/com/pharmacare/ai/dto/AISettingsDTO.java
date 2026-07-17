package com.pharmacare.ai.dto;

import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class AISettingsDTO {
    private Long id;
    private String theme;
    private String language;
    private String voice;
    private boolean clearHistoryOnExit;
}
