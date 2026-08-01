package com.lms.backend.repository;

import com.lms.backend.entity.Announcement;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AnnouncementRepository extends JpaRepository<Announcement, Long> {
    List<Announcement> findByTargetAudienceInOrderByCreatedAtDesc(List<String> targetAudiences);
    List<Announcement> findAllByOrderByCreatedAtDesc();
}
