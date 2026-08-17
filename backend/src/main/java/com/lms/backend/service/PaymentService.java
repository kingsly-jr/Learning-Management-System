package com.lms.backend.service;

import com.lms.backend.entity.Course;
import com.lms.backend.entity.Notification;
import com.lms.backend.entity.Student;
import com.lms.backend.entity.Transaction;
import com.lms.backend.entity.Enrollment;
import com.lms.backend.repository.CourseRepository;
import com.lms.backend.repository.NotificationRepository;
import com.lms.backend.repository.StudentRepository;
import com.lms.backend.repository.TransactionRepository;
import com.lms.backend.repository.EnrollmentRepository;
import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.razorpay.Utils;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;

@Service
public class PaymentService {

    @Value("${razorpay.key.id}")
    private String keyId;

    @Value("${razorpay.key.secret}")
    private String keySecret;

    private final TransactionRepository transactionRepository;
    private final CourseRepository courseRepository;
    private final StudentRepository studentRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final EmailService emailService;
    private final NotificationRepository notificationRepository;

    public PaymentService(TransactionRepository transactionRepository,
                          CourseRepository courseRepository,
                          StudentRepository studentRepository,
                          EnrollmentRepository enrollmentRepository,
                          EmailService emailService,
                          NotificationRepository notificationRepository) {
        this.transactionRepository = transactionRepository;
        this.courseRepository = courseRepository;
        this.studentRepository = studentRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.emailService = emailService;
        this.notificationRepository = notificationRepository;
    }

    @Transactional
    public String createOrder(Long courseId, String username) {
        Student student = studentRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("Student not found"));

        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new IllegalArgumentException("Course not found"));

        if (course.getPrice() == null || course.getPrice() <= 0) {
            throw new IllegalArgumentException("This course is free, use regular enrollment.");
        }

        try {
            RazorpayClient razorpay = new RazorpayClient(keyId, keySecret);
            JSONObject orderRequest = new JSONObject();
            // Razorpay amount is in paise (multiply by 100)
            orderRequest.put("amount", (int) (course.getPrice() * 100));
            orderRequest.put("currency", "INR");
            orderRequest.put("receipt", "txn_" + System.currentTimeMillis());

            Order order = razorpay.orders.create(orderRequest);
            String orderId = order.get("id");

            Transaction transaction = new Transaction();
            transaction.setStudent(student);
            transaction.setCourse(course);
            transaction.setAmount(course.getPrice());
            transaction.setRazorpayOrderId(orderId);
            transaction.setStatus("CREATED");
            transactionRepository.save(transaction);

            return orderId;
        } catch (RazorpayException e) {
            throw new RuntimeException("Failed to create Razorpay Order: " + e.getMessage(), e);
        }
    }

    @Transactional
    public void verifyPayment(Map<String, String> payload, String username) {
        String orderId = payload.get("razorpay_order_id");
        String paymentId = payload.get("razorpay_payment_id");
        String signature = payload.get("razorpay_signature");

        if (orderId == null || paymentId == null || signature == null) {
            throw new IllegalArgumentException("Missing payment verification details");
        }

        Transaction transaction = transactionRepository.findByRazorpayOrderId(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Transaction not found for Order ID: " + orderId));

        if (!transaction.getStudent().getUsername().equals(username)) {
            throw new IllegalArgumentException("Unauthorized transaction verification");
        }

        try {
            JSONObject options = new JSONObject();
            options.put("razorpay_order_id", orderId);
            options.put("razorpay_payment_id", paymentId);
            options.put("razorpay_signature", signature);

            boolean isValid = Utils.verifyPaymentSignature(options, keySecret);

            if (isValid) {
                if (!"PAID".equals(transaction.getStatus())) {
                    transaction.setStatus("PAID");
                    transaction.setRazorpayPaymentId(paymentId);
                    transaction.setPaymentMethod("Razorpay");
                    
                    if (transaction.getCourse().getInstructor() != null) {
                        transaction.setInstructorId(transaction.getCourse().getInstructor().getId());
                    }
                    
                    Double coursePrice = transaction.getAmount();
                    if (coursePrice != null && coursePrice > 0) {
                        Double gstAmount = Math.round((coursePrice * 18.0 / 100.0) * 100.0) / 100.0;
                        transaction.setGstAmount(gstAmount);
                        
                        Double netRevenue = Math.round((coursePrice - gstAmount) * 100.0) / 100.0;
                        transaction.setNetRevenue(netRevenue);
                        
                        Double adminEarnings = Math.round((netRevenue * 80.0 / 100.0) * 100.0) / 100.0;
                        transaction.setAdminEarnings(adminEarnings);
                        
                        Double instructorEarnings = Math.round((netRevenue - adminEarnings) * 100.0) / 100.0;
                        transaction.setInstructorEarnings(instructorEarnings);
                    }

                    transactionRepository.save(transaction);

                    // Notify admin about student payment
                    Notification paymentNotif = new Notification(
                        "💳 Student " + transaction.getStudent().getUsername() + " paid ₹" + transaction.getAmount() + " for course: " + transaction.getCourse().getTitle(),
                        "kingsly",
                        transaction.getStudent().getUsername(),
                        transaction.getCourse().getId(),
                        "STUDENT_PAYMENT"
                    );
                    notificationRepository.save(paymentNotif);
                }
                // Create enrollment
                Optional<Enrollment> existing = enrollmentRepository.findByStudentIdAndCourseId(
                        transaction.getStudent().getId(), transaction.getCourse().getId());
                
                if (existing.isEmpty()) {
                    Enrollment enrollment = new Enrollment(transaction.getStudent(), transaction.getCourse());
                    enrollmentRepository.save(enrollment);

                    String instructorName = transaction.getCourse().getInstructor() != null
                        ? transaction.getCourse().getInstructor().getFullName()
                        : "LearnSphere";
                    emailService.sendCourseEnrollmentEmail(
                        transaction.getStudent().getEmail(),
                        transaction.getStudent().getUsername(),
                        transaction.getCourse().getTitle(),
                        instructorName
                    );
                }
            } else {
                transaction.setStatus("FAILED");
                transactionRepository.save(transaction);
                throw new IllegalArgumentException("Payment signature verification failed");
            }
        } catch (RazorpayException e) {
            throw new RuntimeException("Error verifying payment signature: " + e.getMessage(), e);
        }
    }

    @Transactional(readOnly = true)
    public java.util.List<com.lms.backend.dto.TransactionDTO> getAllTransactions() {
        return transactionRepository.findAll().stream()
                .sorted((t1, t2) -> t2.getCreatedAt().compareTo(t1.getCreatedAt()))
                .map(com.lms.backend.dto.TransactionDTO::new)
                .collect(java.util.stream.Collectors.toList());
    }
}
