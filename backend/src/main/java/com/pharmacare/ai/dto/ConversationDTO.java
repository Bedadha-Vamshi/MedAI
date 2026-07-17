package com.pharmacare.ai.dto;

import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class ConversationDTO {
    private Long id;
    private String title;
    private boolean pinned;
    private List<MessageDTO> messages;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class MessageDTO {
        private Long id;
        private String sender; // USER | AI
        private String content;
        private String rating; // NONE | LIKE | DISLIKE
        private String feedback;
        private LocalDateTime createdAt;
    }
}
