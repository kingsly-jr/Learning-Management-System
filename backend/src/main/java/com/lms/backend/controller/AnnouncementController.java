package com.lms.backend.controller;

import com.lms.backend.dto.AnnouncementDTO;
import com.lms.backend.entity.Announcement;
import com.lms.backend.entity.Instructor;
import com.lms.backend.entity.Notification;
import com.lms.backend.entity.Student;
import com.lms.backend.repository.AnnouncementRepository;
import com.lms.backend.repository.InstructorRepository;
import com.lms.backend.repository.NotificationRepository;
import com.lms.backend.repository.StudentRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/announcements")
@Transactional
public class AnnouncementController {

    private final AnnouncementRepository announcementRepository;
    private final StudentRepository studentRepository;
    private final InstructorRepository instructorRepository;
    private final NotificationRepository notificationRepository;

    public AnnouncementController(AnnouncementRepository announcementRepository,
                                  StudentRepository studentRepository,
                                  InstructorRepository instructorRepository,
                                  NotificationRepository notificationRepository) {
        this.announcementRepository = announcementRepository;
        this.studentRepository = studentRepository;
        this.instructorRepository = instructorRepository;
        this.notificationRepository = notificationRepository;
    }

    @GetMapping
    public ResponseEntity<List<AnnouncementDTO>> getAnnouncements(Authentication authentication) {
        if (authentication == null) {
            return ResponseEntity.ok(List.of());
        }

        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        boolean isInstructor = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_INSTRUCTOR"));

        if (isAdmin) {
            List<AnnouncementDTO> list = announcementRepository.findAllByOrderByCreatedAtDesc()
                    .stream().map(AnnouncementDTO::new).collect(Collectors.toList());
            return ResponseEntity.ok(list);
        }

        List<String> targetAudiences = new ArrayList<>();
        targetAudiences.add("ALL");
        if (isInstructor) {
            targetAudiences.add("INSTRUCTORS");
        } else {
            targetAudiences.add("STUDENTS");
        }

        List<AnnouncementDTO> list = announcementRepository.findByTargetAudienceInOrderByCreatedAtDesc(targetAudiences)
                .stream().map(AnnouncementDTO::new).collect(Collectors.toList());
        return ResponseEntity.ok(list);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AnnouncementDTO> createAnnouncement(@RequestBody AnnouncementDTO dto, Authentication authentication) {
        String adminUsername = authentication.getName();

        Announcement announcement = new Announcement(
            dto.getTitle(),
            dto.getContent(),
            dto.getTargetAudience() != null ? dto.getTargetAudience().toUpperCase() : "ALL",
            adminUsername
        );

        Announcement saved = announcementRepository.save(announcement);

        // Push in-app notifications to targeted audience
        List<Notification> notifs = new ArrayList<>();
        String target = saved.getTargetAudience();

        if ("INSTRUCTORS".equals(target) || "ALL".equals(target)) {
            List<Instructor> instructors = instructorRepository.findAll();
            for (Instructor ins : instructors) {
                notifs.add(new Notification(
                    "📢 Announcement: " + saved.getTitle(),
                    ins.getUsername(),
                    adminUsername,
                    null,
                    "ANNOUNCEMENT"
                ));
            }
        }

        if ("STUDENTS".equals(target) || "ALL".equals(target)) {
            List<Student> students = studentRepository.findAll();
            for (Student stu : students) {
                notifs.add(new Notification(
                    "📢 Announcement: " + saved.getTitle(),
                    stu.getUsername(),
                    adminUsername,
                    null,
                    "ANNOUNCEMENT"
                ));
            }
        }

        if (!notifs.isEmpty()) {
            notificationRepository.saveAll(notifs);
        }

        return ResponseEntity.ok(new AnnouncementDTO(saved));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteAnnouncement(@PathVariable Long id) {
        announcementRepository.deleteById(id);
        return ResponseEntity.ok().build();
    }
}
