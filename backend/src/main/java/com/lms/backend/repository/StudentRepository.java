package com.lms.backend.repository;

import com.lms.backend.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface StudentRepository extends JpaRepository<Student, Long> {
    Optional<Student> findByUsername(String username);
    Optional<Student> findByEmail(String email);
    boolean existsByUsername(String username);
    boolean existsByEmail(String email);
    boolean existsByPhoneNumber(String phoneNumber);
    // Leaderboard: let the DB sort and limit instead of loading all students
    List<Student> findTop5ByXpNotNullOrderByXpDesc();
}
