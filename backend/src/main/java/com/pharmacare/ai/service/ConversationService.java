package com.pharmacare.ai.service;

import com.pharmacare.ai.dto.ConversationDTO;
import com.pharmacare.ai.entity.Conversation;
import com.pharmacare.ai.entity.Message;
import com.pharmacare.ai.entity.User;
import com.pharmacare.ai.exception.BadRequestException;
import com.pharmacare.ai.exception.ResourceNotFoundException;
import com.pharmacare.ai.repository.ConversationRepository;
import com.pharmacare.ai.repository.MessageRepository;
import com.pharmacare.ai.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ConversationService {

    private final ConversationRepository conversationRepository;
    private final MessageRepository messageRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<ConversationDTO> getHistory(String email) {
        User user = getUser(email);
        return conversationRepository.findByUserIdOrderByPinnedDescUpdatedAtDesc(user.getId())
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ConversationDTO getConversation(String email, Long id) {
        User user = getUser(email);
        Conversation conv = conversationRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Conversation not found"));
        return toDTO(conv);
    }

    @Transactional
    public ConversationDTO rename(String email, Long id, String title) {
        User user = getUser(email);
        Conversation conv = conversationRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Conversation not found"));
        conv.setTitle(title);
        return toDTO(conversationRepository.save(conv));
    }

    @Transactional
    public ConversationDTO pin(String email, Long id, boolean pinned) {
        User user = getUser(email);
        Conversation conv = conversationRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Conversation not found"));
        conv.setPinned(pinned);
        return toDTO(conversationRepository.save(conv));
    }

    @Transactional
    public void delete(String email, Long id) {
        User user = getUser(email);
        Conversation conv = conversationRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Conversation not found"));
        conversationRepository.delete(conv);
    }

    @Transactional
    public void clearAll(String email) {
        User user = getUser(email);
        conversationRepository.deleteByUserId(user.getId());
    }

    @Transactional
    public ConversationDTO.MessageDTO rateMessage(String email, Long messageId, String rating, String feedback) {
        User user = getUser(email);
        Message msg = messageRepository.findById(messageId)
                .orElseThrow(() -> new ResourceNotFoundException("Message not found"));

        if (!msg.getConversation().getUser().getId().equals(user.getId())) {
            throw new BadRequestException("Access denied.");
        }

        if (rating != null) {
            String upper = rating.toUpperCase();
            if (!upper.equals("NONE") && !upper.equals("LIKE") && !upper.equals("DISLIKE")) {
                throw new BadRequestException("Invalid rating value.");
            }
            msg.setRating(upper);
        }
        if (feedback != null) {
            msg.setFeedback(feedback);
        }

        Message saved = messageRepository.save(msg);
        return ConversationDTO.MessageDTO.builder()
                .id(saved.getId())
                .sender(saved.getSender())
                .content(saved.getContent())
                .rating(saved.getRating())
                .feedback(saved.getFeedback())
                .createdAt(saved.getCreatedAt())
                .build();
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    public ConversationDTO toDTO(Conversation c) {
        List<ConversationDTO.MessageDTO> msgs = c.getMessages().stream()
                .map(m -> ConversationDTO.MessageDTO.builder()
                        .id(m.getId())
                        .sender(m.getSender())
                        .content(m.getContent())
                        .rating(m.getRating())
                        .feedback(m.getFeedback())
                        .createdAt(m.getCreatedAt())
                        .build())
                .collect(Collectors.toList());

        return ConversationDTO.builder()
                .id(c.getId())
                .title(c.getTitle())
                .pinned(c.isPinned())
                .messages(msgs)
                .createdAt(c.getCreatedAt())
                .updatedAt(c.getUpdatedAt())
                .build();
    }
}
