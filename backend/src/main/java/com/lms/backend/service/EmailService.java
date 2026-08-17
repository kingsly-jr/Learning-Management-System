package com.lms.backend.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String senderEmail;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    /**
     * Sends an HTML email asynchronously. Falls back to console log if SMTP is not configured.
     */
    @Async
    public void sendEmail(String to, String subject, String plainBody) {
        String htmlBody = wrapInTemplate(subject, plainBody.replace("\n", "<br>"));
        sendHtmlEmail(to, subject, htmlBody);
    }

    /**
     * Core HTML email sender — called for all styled branded emails.
     */
    @Async
    public void sendHtmlEmail(String to, String subject, String htmlContent) {
        if (senderEmail == null || senderEmail.isBlank()) {
            logger.info("\n=======================================================");
            logger.info("📧 [MOCK EMAIL - SMTP not configured]");
            logger.info("TO:      {}", to);
            logger.info("SUBJECT: {}", subject);
            logger.info("=========================================================\n");
            return;
        }

        try {
            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, "UTF-8");
            helper.setFrom("LearnSphere LMS <" + senderEmail + ">");
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlContent, true);
            mailSender.send(mimeMessage);
            logger.info("✅ Email sent to {} | Subject: {}", to, subject);
        } catch (MessagingException e) {
            logger.error("❌ Failed to send email to {} | Reason: {}", to, e.getMessage());
        }
    }

    // ─── Email Template Methods ────────────────────────────────────────────────

    /** Welcome email for newly registered students or instructors */
    public void sendWelcomeEmail(String to, String username, String role) {
        String roleLabel = role.equalsIgnoreCase("INSTRUCTOR") ? "Instructor" : "Student";
        String icon = role.equalsIgnoreCase("INSTRUCTOR") ? "🧑‍🏫" : "🎓";
        String body = "<p>Hi <strong>" + username + "</strong>,</p>"
            + "<p>Welcome to <strong>LearnSphere LMS</strong>! " + icon + "</p>"
            + "<p>Your account has been created successfully as a <strong>" + roleLabel + "</strong>.</p>"
            + "<p>You can now log in and explore all the learning content available on our platform.</p>"
            + "<p>Happy Learning! 🚀</p>";
        sendHtmlEmail(to, "Welcome to LearnSphere! 🎓", wrapInTemplate("Welcome to LearnSphere!", body));
    }

    /** 6-digit OTP email for password reset */
    public void sendPasswordResetEmail(String to, String username, String otp) {
        String body = "<p>Hi <strong>" + username + "</strong>,</p>"
            + "<p>You requested a password reset for your <strong>LearnSphere</strong> account.</p>"
            + "<p>Your 6-digit verification code is:</p>"
            + "<div style='text-align:center; margin: 24px 0;'>"
            + "<span style='font-size: 36px; font-weight: 900; letter-spacing: 12px; color: #6c63ff; "
            + "background: #f0eeff; padding: 16px 28px; border-radius: 12px; display: inline-block;'>"
            + otp + "</span></div>"
            + "<p style='color:#888; font-size: 13px;'>⏱️ This code expires in <strong>15 minutes</strong>.</p>"
            + "<p style='color:#888; font-size: 13px;'>If you did not request this reset, please ignore this email.</p>";
        sendHtmlEmail(to, "🔐 LearnSphere Password Reset Code", wrapInTemplate("Password Reset Code", body));
    }

    /** Course enrollment confirmation email */
    public void sendCourseEnrollmentEmail(String to, String username, String courseTitle, String instructorName) {
        String body = "<p>Hi <strong>" + username + "</strong>,</p>"
            + "<p>🎉 You have successfully enrolled in:</p>"
            + "<div style='background: #f0eeff; border-left: 4px solid #6c63ff; padding: 14px 20px; "
            + "border-radius: 8px; margin: 16px 0;'>"
            + "<strong style='font-size: 18px;'>" + courseTitle + "</strong><br>"
            + "<span style='color: #666;'>Instructor: " + instructorName + "</span></div>"
            + "<p>You can access your course dashboard anytime and track your progress.</p>"
            + "<p>Good luck on your learning journey! 💪</p>";
        sendHtmlEmail(to, "✅ Enrollment Confirmed: " + courseTitle, wrapInTemplate("Enrollment Confirmed", body));
    }

    /** Course completion and certificate notification email */
    public void sendCourseCompletionEmail(String to, String username, String courseTitle) {
        String body = "<p>Hi <strong>" + username + "</strong>,</p>"
            + "<p>🏆 Congratulations! You have successfully completed:</p>"
            + "<div style='background: #fff8e1; border-left: 4px solid #ffc107; padding: 14px 20px; "
            + "border-radius: 8px; margin: 16px 0;'>"
            + "<strong style='font-size: 18px;'>" + courseTitle + "</strong></div>"
            + "<p>Your certificate of completion is now available for download from your student dashboard.</p>"
            + "<p>We are incredibly proud of your achievement! 🌟</p>";
        sendHtmlEmail(to, "🏆 Certificate Ready: " + courseTitle, wrapInTemplate("Course Completed!", body));
    }

    /** Inactivity reminder email for students who haven't progressed in a while */
    public void sendInactivityReminderEmail(String to, String username, String courseTitle, double progressPercent) {
        int progressInt = (int) progressPercent;
        String body = "<p>Hi <strong>" + username + "</strong>,</p>"
            + "<p>We noticed you haven't logged in for a while. Your course is waiting for you! ⏰</p>"
            + "<div style='background: #fff3cd; border-left: 4px solid #fd7e14; padding: 14px 20px; "
            + "border-radius: 8px; margin: 16px 0;'>"
            + "<strong style='font-size: 16px;'>" + courseTitle + "</strong><br>"
            + "<span style='color: #666;'>Your progress: <strong>" + progressInt + "%</strong> complete</span><br>"
            + "<div style='background: #e9ecef; border-radius: 20px; height: 10px; margin-top: 10px;'>"
            + "<div style='background: #6c63ff; border-radius: 20px; height: 10px; width: " + progressInt + "%;'></div></div>"
            + "</div>"
            + "<p>Keep going — you're so close! Log in today and continue your learning journey. 💡</p>";
        sendHtmlEmail(to, "⏰ Hey " + username + ", your course is waiting!", wrapInTemplate("Continue Learning", body));
    }

    // ─── HTML Template Wrapper ─────────────────────────────────────────────────

    private String wrapInTemplate(String title, String contentBody) {
        return "<!DOCTYPE html>"
            + "<html><head><meta charset='UTF-8'>"
            + "<meta name='viewport' content='width=device-width,initial-scale=1'>"
            + "<title>" + title + "</title></head>"
            + "<body style='margin:0; padding:0; background:#f4f6fb; font-family: -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif;'>"
            + "<table width='100%' cellpadding='0' cellspacing='0' bgcolor='#f4f6fb' style='padding: 40px 0;'>"
            + "<tr><td align='center'>"
            + "<table width='600' cellpadding='0' cellspacing='0' style='max-width: 600px; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08);'>"
            // Header
            + "<tr><td style='background: linear-gradient(135deg, #6c63ff 0%, #3b82f6 100%); padding: 32px 40px; text-align: center;'>"
            + "<h1 style='margin: 0; color: #ffffff; font-size: 28px; font-weight: 800; letter-spacing: -0.5px;'>🎓 LearnSphere</h1>"
            + "<p style='margin: 6px 0 0; color: rgba(255,255,255,0.85); font-size: 14px;'>Learning Management System</p>"
            + "</td></tr>"
            // Body
            + "<tr><td style='padding: 36px 40px; color: #374151; font-size: 15px; line-height: 1.7;'>"
            + contentBody
            + "</td></tr>"
            // Footer
            + "<tr><td style='background: #f9fafb; padding: 24px 40px; border-top: 1px solid #e5e7eb; text-align: center;'>"
            + "<p style='margin: 0; font-size: 12px; color: #9ca3af;'>© 2025 LearnSphere LMS. All rights reserved.</p>"
            + "<p style='margin: 6px 0 0; font-size: 12px; color: #9ca3af;'>This email was sent to you because you are registered on LearnSphere.</p>"
            + "</td></tr>"
            + "</table>"
            + "</td></tr></table>"
            + "</body></html>";
    }
}
