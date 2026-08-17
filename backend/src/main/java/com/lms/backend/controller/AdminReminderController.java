package com.lms.backend.controller;

import com.lms.backend.service.ReminderSchedulerService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * Admin-only controller to trigger learning reminder emails on demand.
 * Endpoint: POST /api/admin/reminders/send
 */
@RestController
@RequestMapping("/api/admin/reminders")
public class AdminReminderController {

    private final ReminderSchedulerService reminderSchedulerService;

    public AdminReminderController(ReminderSchedulerService reminderSchedulerService) {
        this.reminderSchedulerService = reminderSchedulerService;
    }

    /**
     * Manually trigger inactivity reminder emails to all students
     * with incomplete course progress. Admin-only.
     */
    @PostMapping("/send")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> sendRemindersNow() {
        int count = reminderSchedulerService.sendRemindersNow();
        return ResponseEntity.ok(Map.of(
            "success", true,
            "message", "Reminder emails dispatched successfully.",
            "remindersDispatched", count
        ));
    }
}
