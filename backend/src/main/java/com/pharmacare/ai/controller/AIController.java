package com.pharmacare.ai.controller;

import com.pharmacare.ai.dto.AIChatRequestDTO;
import com.pharmacare.ai.dto.AISettingsDTO;
import com.pharmacare.ai.dto.ConversationDTO;
import com.pharmacare.ai.service.AIService;
import com.pharmacare.ai.service.AISettingsService;
import com.pharmacare.ai.service.ConversationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/ai")
@RequiredArgsConstructor
@PreAuthorize("isAuthenticated()")
public class AIController {

    private final AIService aiService;
    private final ConversationService conversationService;
    private final AISettingsService aiSettingsService;

    @PostMapping("/chat")
    public ResponseEntity<ConversationDTO> chat(
            @Valid @RequestBody AIChatRequestDTO request,
            Authentication auth) {
        return ResponseEntity.ok(aiService.processChat(auth.getName(), request));
    }

    @GetMapping("/history")
    public ResponseEntity<List<ConversationDTO>> getHistory(Authentication auth) {
        return ResponseEntity.ok(conversationService.getHistory(auth.getName()));
    }

    @GetMapping("/history/{id}")
    public ResponseEntity<ConversationDTO> getConversation(
            @PathVariable Long id,
            Authentication auth) {
        return ResponseEntity.ok(conversationService.getConversation(auth.getName(), id));
    }

    @PutMapping("/history/{id}/title")
    public ResponseEntity<ConversationDTO> rename(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            Authentication auth) {
        String title = body.get("title");
        return ResponseEntity.ok(conversationService.rename(auth.getName(), id, title));
    }

    @PostMapping("/history/{id}/pin")
    public ResponseEntity<ConversationDTO> pin(
            @PathVariable Long id,
            @RequestBody Map<String, Boolean> body,
            Authentication auth) {
        boolean pinned = body.getOrDefault("pinned", false);
        return ResponseEntity.ok(conversationService.pin(auth.getName(), id, pinned));
    }

    @DeleteMapping("/history/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id, Authentication auth) {
        conversationService.delete(auth.getName(), id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/history")
    public ResponseEntity<Void> clearAll(Authentication auth) {
        conversationService.clearAll(auth.getName());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/chat/{msgId}/feedback")
    public ResponseEntity<ConversationDTO.MessageDTO> rateMessage(
            @PathVariable Long msgId,
            @RequestBody Map<String, String> body,
            Authentication auth) {
        String rating = body.get("rating");
        String feedback = body.get("feedback");
        return ResponseEntity.ok(conversationService.rateMessage(auth.getName(), msgId, rating, feedback));
    }

    @GetMapping("/settings")
    public ResponseEntity<AISettingsDTO> getSettings(Authentication auth) {
        return ResponseEntity.ok(aiSettingsService.getSettings(auth.getName()));
    }

    @PutMapping("/settings")
    public ResponseEntity<AISettingsDTO> updateSettings(
            @RequestBody AISettingsDTO dto,
            Authentication auth) {
        return ResponseEntity.ok(aiSettingsService.updateSettings(auth.getName(), dto));
    }

    @PostMapping("/voice")
    public ResponseEntity<Map<String, String>> voiceProcess(
            @RequestBody Map<String, String> body,
            Authentication auth) {
        // Voice assistance utility endpoint (e.g. returns mock audio base64 or TTS suggestions)
        return ResponseEntity.ok(Map.of("status", "Speech processed successfully. Use Web Speech APIs for direct client playback."));
    }
}
