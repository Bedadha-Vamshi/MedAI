package com.pharmacare.ai.service;

import com.pharmacare.ai.entity.SearchHistory;
import com.pharmacare.ai.entity.User;
import com.pharmacare.ai.exception.ResourceNotFoundException;
import com.pharmacare.ai.repository.SearchHistoryRepository;
import com.pharmacare.ai.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SearchHistoryService {

    private final SearchHistoryRepository searchHistoryRepository;
    private final UserRepository userRepository;

    @Transactional
    public void saveSearch(String email, String keyword) {
        if (keyword == null || keyword.isBlank()) return;
        User user = getUser(email);

        // Keep only last 20 unique searches — delete duplicate if exists
        List<SearchHistory> existing = searchHistoryRepository.findByUserIdOrderBySearchedAtDesc(user.getId());
        existing.stream()
                .filter(s -> s.getKeyword().equalsIgnoreCase(keyword.trim()))
                .forEach(searchHistoryRepository::delete);

        SearchHistory search = SearchHistory.builder()
                .user(user)
                .keyword(keyword.trim())
                .build();
        searchHistoryRepository.save(search);

        // Trim to 20
        List<SearchHistory> all = searchHistoryRepository.findByUserIdOrderBySearchedAtDesc(user.getId());
        if (all.size() > 20) {
            searchHistoryRepository.deleteAll(all.subList(20, all.size()));
        }
    }

    @Transactional(readOnly = true)
    public List<String> getHistory(String email) {
        User user = getUser(email);
        return searchHistoryRepository.findDistinctKeywordsByUserId(user.getId());
    }

    @Transactional
    public void deleteEntry(String email, Long id) {
        User user = getUser(email);
        SearchHistory entry = searchHistoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Entry not found"));
        if (!entry.getUser().getId().equals(user.getId()))
            throw new ResourceNotFoundException("Entry not found");
        searchHistoryRepository.delete(entry);
    }

    @Transactional
    public void clearAll(String email) {
        User user = getUser(email);
        searchHistoryRepository.deleteAllByUserId(user.getId());
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }
}
