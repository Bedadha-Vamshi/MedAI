package com.pharmacare.ai.controller;

import com.pharmacare.ai.service.SearchHistoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/search-history")
@RequiredArgsConstructor
public class SearchHistoryController {

    private final SearchHistoryService searchHistoryService;

    @GetMapping
    public ResponseEntity<List<String>> getHistory(Authentication auth) {
        return ResponseEntity.ok(searchHistoryService.getHistory(auth.getName()));
    }

    @PostMapping
    public ResponseEntity<Void> saveSearch(
            @RequestBody Map<String, String> body,
            Authentication auth) {
        searchHistoryService.saveSearch(auth.getName(), body.get("keyword"));
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteEntry(@PathVariable Long id, Authentication auth) {
        searchHistoryService.deleteEntry(auth.getName(), id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping
    public ResponseEntity<Void> clearAll(Authentication auth) {
        searchHistoryService.clearAll(auth.getName());
        return ResponseEntity.noContent().build();
    }
}
