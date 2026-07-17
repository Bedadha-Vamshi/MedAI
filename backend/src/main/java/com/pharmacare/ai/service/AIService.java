package com.pharmacare.ai.service;

import com.pharmacare.ai.dto.AIChatRequestDTO;
import com.pharmacare.ai.dto.ConversationDTO;

public interface AIService {
    ConversationDTO processChat(String email, AIChatRequestDTO request);
}
