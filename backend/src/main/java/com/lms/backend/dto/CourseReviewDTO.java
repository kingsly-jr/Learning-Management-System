package com.lms.backend.dto;

import com.lms.backend.entity.CourseReview;
import java.time.LocalDateTime;

public class CourseReviewDTO {
    private Long id;
    private Long courseId;
    private String courseTitle;
    private Long studentId;
    private String studentUsername;
    private String studentFullName;
    private String studentThumbnailUrl;
    private Integer rating;
    private String comment;
    private LocalDateTime createdAt;

    public CourseReviewDTO() {}

    public CourseReviewDTO(CourseReview review) {
        this.id = review.getId();
        if (review.getCourse() != null) {
            this.courseId = review.getCourse().getId();
            this.courseTitle = review.getCourse().getTitle();
        }
        if (review.getStudent() != null) {
            this.studentId = review.getStudent().getId();
            this.studentUsername = review.getStudent().getUsername();
            this.studentFullName = review.getStudent().getFullName();
            this.studentThumbnailUrl = review.getStudent().getThumbnailUrl();
        }
        this.rating = review.getRating();
        this.comment = review.getComment();
        this.createdAt = review.getCreatedAt();
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getCourseId() { return courseId; }
    public void setCourseId(Long courseId) { this.courseId = courseId; }

    public String getCourseTitle() { return courseTitle; }
    public void setCourseTitle(String courseTitle) { this.courseTitle = courseTitle; }

    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }

    public String getStudentUsername() { return studentUsername; }
    public void setStudentUsername(String studentUsername) { this.studentUsername = studentUsername; }

    public String getStudentFullName() { return studentFullName; }
    public void setStudentFullName(String studentFullName) { this.studentFullName = studentFullName; }

    public String getStudentThumbnailUrl() { return studentThumbnailUrl; }
    public void setStudentThumbnailUrl(String studentThumbnailUrl) { this.studentThumbnailUrl = studentThumbnailUrl; }

    public Integer getRating() { return rating; }
    public void setRating(Integer rating) { this.rating = rating; }

    public String getComment() { return comment; }
    public void setComment(String comment) { this.comment = comment; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
