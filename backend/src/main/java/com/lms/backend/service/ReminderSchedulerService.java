package com.lms.backend.service;

import com.lms.backend.entity.Enrollment;
import com.lms.backend.repository.EnrollmentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Scheduled service that sends automated learning reminder emails
 * to students who have not made progress on their courses for 3+ days.
 *
 * Runs every day at 10:00 AM (Indian Standard Time).
 */
@Service
public class ReminderSchedulerService {

    private static final Logger logger = LoggerFactory.getLogger(ReminderSchedulerService.class);

    private final EnrollmentRepository enrollmentRepository;
    private final EmailService emailService;

    public ReminderSchedulerService(EnrollmentRepository enrollmentRepository,
                                    EmailService emailService) {
        this.enrollmentRepository = enrollmentRepository;
        this.emailService = emailService;
    }

    /**
     * Sends inactivity reminders every day at 10:00 AM to students
     * who have active (non-100%) enrollments and haven't enrolled recently.
     *
     * Cron: second minute hour day month weekday
     * "0 0 10 * * ?" = every day at 10:00 AM
     */
    @Scheduled(cron = "0 0 10 * * ?")
    public void sendInactivityReminders() {
        logger.info("📬 Running daily inactivity reminder job at {}", LocalDateTime.now());

        // Find all incomplete enrollments (progress < 100%)
        List<Enrollment> incompleteEnrollments = enrollmentRepository.findAll().stream()
            .filter(e -> e.getProgressPercentage() != null && e.getProgressPercentage() < 100.0)
            .filter(e -> e.getStudent() != null && e.getStudent().getEmail() != null)
            .filter(e -> e.getCourse() != null)
            // Only remind for enrollments older than 3 days (student hasn't just enrolled)
            .filter(e -> e.getEnrolledAt() != null &&
                        e.getEnrolledAt().isBefore(LocalDateTime.now().minusDays(3)))
            .toList();

        logger.info("📋 Found {} students to send inactivity reminders to.", incompleteEnrollments.size());

        for (Enrollment enrollment : incompleteEnrollments) {
            try {
                emailService.sendInactivityReminderEmail(
                    enrollment.getStudent().getEmail(),
                    enrollment.getStudent().getUsername(),
                    enrollment.getCourse().getTitle(),
                    enrollment.getProgressPercentage()
                );
                logger.info("✅ Reminder sent to {} for course '{}'",
                    enrollment.getStudent().getEmail(),
                    enrollment.getCourse().getTitle());
            } catch (Exception e) {
                logger.error("❌ Failed to send reminder to {}: {}",
                    enrollment.getStudent().getEmail(), e.getMessage());
            }
        }

        logger.info("📬 Inactivity reminder job completed. Processed {} reminders.", incompleteEnrollments.size());
    }

    /**
     * Admin-triggerable manual reminder dispatch — can be called from AdminController.
     * Returns the number of reminder emails dispatched.
     */
    public int sendRemindersNow() {
        logger.info("📬 Manual reminder dispatch triggered at {}", LocalDateTime.now());

        List<Enrollment> incompleteEnrollments = enrollmentRepository.findAll().stream()
            .filter(e -> e.getProgressPercentage() != null && e.getProgressPercentage() < 100.0)
            .filter(e -> e.getStudent() != null && e.getStudent().getEmail() != null)
            .filter(e -> e.getCourse() != null)
            .toList();

        int count = 0;
        for (Enrollment enrollment : incompleteEnrollments) {
            try {
                emailService.sendInactivityReminderEmail(
                    enrollment.getStudent().getEmail(),
                    enrollment.getStudent().getUsername(),
                    enrollment.getCourse().getTitle(),
                    enrollment.getProgressPercentage()
                );
                count++;
            } catch (Exception e) {
                logger.error("❌ Failed to send manual reminder: {}", e.getMessage());
            }
        }

        logger.info("📬 Manual reminder job completed. {} reminders dispatched.", count);
        return count;
    }
}
