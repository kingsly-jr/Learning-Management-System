package com.lms.backend.controller;

import com.lms.backend.dto.CourseReviewDTO;
import com.lms.backend.service.CourseReviewService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/courses")
public class CourseReviewController {

    private final CourseReviewService courseReviewService;

    public CourseReviewController(CourseReviewService courseReviewService) {
        this.courseReviewService = courseReviewService;
    }

    /**
     * Get all reviews for a specific course (Public).
     */
    @GetMapping("/{courseId}/reviews")
    public ResponseEntity<List<CourseReviewDTO>> getCourseReviews(@PathVariable Long courseId) {
        return ResponseEntity.ok(courseReviewService.getReviewsByCourse(courseId));
    }

    /**
     * Get rating summary (average & total count) for a course (Public).
     */
    @GetMapping("/{courseId}/rating-summary")
    public ResponseEntity<Map<String, Object>> getCourseRatingSummary(@PathVariable Long courseId) {
        return ResponseEntity.ok(courseReviewService.getCourseRatingSummary(courseId));
    }

    /**
     * Submit or update a review for a course (Enrolled Student).
     */
    @PostMapping("/{courseId}/reviews")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<CourseReviewDTO> submitReview(@PathVariable Long courseId,
                                                        @RequestBody Map<String, Object> payload,
                                                        Authentication authentication) {
        Integer rating = payload.get("rating") != null ? Integer.parseInt(payload.get("rating").toString()) : null;
        String comment = payload.get("comment") != null ? payload.get("comment").toString() : "";
        CourseReviewDTO dto = courseReviewService.submitOrUpdateReview(courseId, rating, comment, authentication.getName());
        return ResponseEntity.ok(dto);
    }

    /**
     * Delete a review (Student author or Admin).
     */
    @DeleteMapping("/reviews/{reviewId}")
    @PreAuthorize("hasAnyRole('STUDENT', 'ADMIN')")
    public ResponseEntity<Map<String, String>> deleteReview(@PathVariable Long reviewId,
                                                            Authentication authentication) {
        courseReviewService.deleteReview(reviewId, authentication.getName());
        return ResponseEntity.ok(Map.of("message", "Review deleted successfully"));
    }
}
