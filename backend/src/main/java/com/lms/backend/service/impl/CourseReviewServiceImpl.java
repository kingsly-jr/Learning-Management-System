package com.lms.backend.service.impl;

import com.lms.backend.dto.CourseReviewDTO;
import com.lms.backend.entity.Course;
import com.lms.backend.entity.CourseReview;
import com.lms.backend.entity.Student;
import com.lms.backend.repository.CourseRepository;
import com.lms.backend.repository.CourseReviewRepository;
import com.lms.backend.repository.EnrollmentRepository;
import com.lms.backend.repository.StudentRepository;
import com.lms.backend.service.CourseReviewService;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Transactional
public class CourseReviewServiceImpl implements CourseReviewService {

    private final CourseReviewRepository courseReviewRepository;
    private final CourseRepository courseRepository;
    private final StudentRepository studentRepository;
    private final EnrollmentRepository enrollmentRepository;

    public CourseReviewServiceImpl(CourseReviewRepository courseReviewRepository,
                                   CourseRepository courseRepository,
                                   StudentRepository studentRepository,
                                   EnrollmentRepository enrollmentRepository) {
        this.courseReviewRepository = courseReviewRepository;
        this.courseRepository = courseRepository;
        this.studentRepository = studentRepository;
        this.enrollmentRepository = enrollmentRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<CourseReviewDTO> getReviewsByCourse(Long courseId) {
        return courseReviewRepository.findByCourseIdOrderByCreatedAtDesc(courseId).stream()
                .map(CourseReviewDTO::new)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> getCourseRatingSummary(Long courseId) {
        Double avg = courseReviewRepository.getAverageRatingByCourseId(courseId);
        long count = courseReviewRepository.countByCourseId(courseId);
        double roundedAvg = avg != null ? Math.round(avg * 10.0) / 10.0 : 5.0;
        return Map.of(
            "averageRating", roundedAvg,
            "totalReviews", count
        );
    }

    @Override
    public CourseReviewDTO submitOrUpdateReview(Long courseId, Integer rating, String comment, String username) {
        if (rating == null || rating < 1 || rating > 5) {
            throw new IllegalArgumentException("Rating must be between 1 and 5 stars.");
        }

        Student student = studentRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("Student not found"));

        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new IllegalArgumentException("Course not found"));

        // Only enrolled students can review
        boolean isEnrolled = enrollmentRepository.existsByStudentIdAndCourseId(student.getId(), courseId);
        if (!isEnrolled) {
            throw new AccessDeniedException("You must be enrolled in this course to leave a review.");
        }

        Optional<CourseReview> existingReview = courseReviewRepository.findByStudentIdAndCourseId(student.getId(), courseId);
        CourseReview review;
        if (existingReview.isPresent()) {
            review = existingReview.get();
            review.setRating(rating);
            review.setComment(comment != null ? comment.trim() : "");
        } else {
            review = new CourseReview(student, course, rating, comment != null ? comment.trim() : "");
        }

        CourseReview saved = courseReviewRepository.save(review);
        return new CourseReviewDTO(saved);
    }

    @Override
    public void deleteReview(Long reviewId, String username) {
        CourseReview review = courseReviewRepository.findById(reviewId)
                .orElseThrow(() -> new IllegalArgumentException("Review not found"));

        // Author or Admin can delete
        boolean isAuthor = review.getStudent() != null && review.getStudent().getUsername().equals(username);
        if (!isAuthor && !"kingsly".equals(username)) {
            throw new AccessDeniedException("You are not authorized to delete this review.");
        }

        courseReviewRepository.delete(review);
    }
}
