package com.pharmacare.ai.repository;

import com.pharmacare.ai.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    java.util.List<User> findByRoleIn(java.util.Collection<com.pharmacare.ai.entity.Role> roles);
}
