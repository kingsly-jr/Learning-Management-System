package com.lms.backend.repository;

import com.lms.backend.entity.Enrollment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {
    List<Enrollment> findByStudentId(Long studentId);
    List<Enrollment> findByCourseId(Long courseId);
    List<Enrollment> findByCourseInstructorUsername(String username);
    Optional<Enrollment> findByStudentIdAndCourseId(Long studentId, Long courseId);
    boolean existsByStudentIdAndCourseId(Long studentId, Long courseId);
    long countByCourseId(Long courseId);
    long countByCourseInstructorId(Long instructorId);
    long countByProgressPercentageGreaterThanEqual(Double percentage);
    long countByCourseInstructorIdAndProgressPercentageGreaterThanEqual(Long instructorId, Double percentage);
    long countByStudentId(Long studentId);
    long countByStudentIdAndProgressPercentageGreaterThanEqual(Long studentId, Double percentage);

    // Batch load student counts for ALL instructors in a single GROUP BY query
    // Returns List<Object[]> where [0]=instructorId (Long), [1]=count (Long)
    @Query("SELECT e.course.instructor.id, COUNT(e) FROM Enrollment e GROUP BY e.course.instructor.id")
    List<Object[]> countPerInstructor();

    // Convenience default method: converts result to a Map<instructorId, count>
    default Map<Long, Long> countPerInstructorAsMap() {
        return countPerInstructor().stream()
                .collect(Collectors.toMap(
                        row -> (Long) row[0],
                        row -> (Long) row[1]
                ));
    }
}
