package com.pharmacare.ai.mapper;

import com.pharmacare.ai.dto.CategoryDTO;
import com.pharmacare.ai.entity.Category;
import org.springframework.stereotype.Component;
import java.util.Collections;
import java.util.Optional;

@Component
public class CategoryMapper {

    public CategoryDTO toDto(Category category) {
        if (category == null) return null;
        int medicineCount = Optional.ofNullable(category.getMedicines())
                .map(list -> list.stream().filter(m -> "ACTIVE".equals(m.getStatus())).count())
                .orElse(0L).intValue();

        return CategoryDTO.builder()
                .id(category.getId())
                .name(category.getName())
                .description(category.getDescription())
                .status(category.getStatus())
                .medicineCount(medicineCount)
                .createdAt(category.getCreatedAt() != null ? category.getCreatedAt().toString() : null)
                .updatedAt(category.getUpdatedAt() != null ? category.getUpdatedAt().toString() : null)
                .build();
    }

    public Category toEntity(CategoryDTO dto) {
        if (dto == null) return null;
        return Category.builder()
                .id(dto.getId())
                .name(dto.getName())
                .description(dto.getDescription())
                .status(dto.getStatus() != null ? dto.getStatus() : "ACTIVE")
                .medicines(Collections.emptyList())
                .build();
    }
}
