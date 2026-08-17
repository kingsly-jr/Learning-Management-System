package com.lms.backend.service;

import com.lms.backend.dto.CourseReviewDTO;
import java.util.List;
import java.util.Map;

public interface CourseReviewService {
    List<CourseReviewDTO> getReviewsByCourse(Long courseId);
    Map<String, Object> getCourseRatingSummary(Long courseId);
    CourseReviewDTO submitOrUpdateReview(Long courseId, Integer rating, String comment, String username);
    void deleteReview(Long reviewId, String username);
}
