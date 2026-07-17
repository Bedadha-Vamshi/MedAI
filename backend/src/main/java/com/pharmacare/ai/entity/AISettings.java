package com.pharmacare.ai.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "ai_settings")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class AISettings {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(nullable = false, length = 20)
    @Builder.Default
    private String theme = "dark"; // light | dark

    @Column(nullable = false, length = 10)
    @Builder.Default
    private String language = "en"; // en | hi | te

    @Column(nullable = false, length = 20)
    @Builder.Default
    private String voice = "female"; // male | female

    @Column(name = "clear_history_on_exit", nullable = false)
    @Builder.Default
    private boolean clearHistoryOnExit = false;
}
