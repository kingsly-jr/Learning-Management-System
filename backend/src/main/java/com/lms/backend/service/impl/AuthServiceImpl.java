package com.lms.backend.service.impl;

import com.lms.backend.config.JwtTokenProvider;
import com.lms.backend.dto.*;
import com.lms.backend.entity.Role;
import com.lms.backend.entity.Student;
import com.lms.backend.entity.Instructor;
import com.lms.backend.entity.AdminUser;
import com.lms.backend.repository.StudentRepository;
import com.lms.backend.repository.InstructorRepository;
import com.lms.backend.repository.AdminUserRepository;
import java.util.Optional;
import com.lms.backend.service.AuthService;
import com.lms.backend.service.EmailService;
import org.springframework.security.authentication.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class AuthServiceImpl implements AuthService {

    private final AuthenticationManager authenticationManager;
    private final StudentRepository studentRepository;
    private final InstructorRepository instructorRepository;
    private final AdminUserRepository adminUserRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;
    private final EmailService emailService;
    private final com.lms.backend.repository.RoleRepository roleRepository;

    public AuthServiceImpl(AuthenticationManager authenticationManager,
                           StudentRepository studentRepository,
                           InstructorRepository instructorRepository,
                           AdminUserRepository adminUserRepository,
                           PasswordEncoder passwordEncoder,
                           JwtTokenProvider tokenProvider,
                           EmailService emailService,
                           com.lms.backend.repository.RoleRepository roleRepository) {
        this.authenticationManager = authenticationManager;
        this.studentRepository = studentRepository;
        this.instructorRepository = instructorRepository;
        this.adminUserRepository = adminUserRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenProvider = tokenProvider;
        this.emailService = emailService;
        this.roleRepository = roleRepository;
    }

    @Override
    public AuthResponse register(RegisterRequest request) {
        if (studentRepository.existsByUsername(request.getUsername()) || instructorRepository.existsByUsername(request.getUsername()) || adminUserRepository.existsByUsername(request.getUsername())) {
            throw new IllegalArgumentException("Username is already taken!");
        }
        if (studentRepository.existsByEmail(request.getEmail()) || instructorRepository.existsByEmail(request.getEmail()) || adminUserRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email Address already in use!");
        }
        if (request.getPhoneNumber() != null && (studentRepository.existsByPhoneNumber(request.getPhoneNumber()) || instructorRepository.existsByPhoneNumber(request.getPhoneNumber()))) {
            throw new IllegalArgumentException("Phone Number already in use!");
        }

        String roleStr = request.getRole() != null ? request.getRole() : "STUDENT";

        // Security: Instructors and Admins must be created by an Administrator.
        // Block self-registration for privileged roles via the public endpoint.
        if (roleStr.equalsIgnoreCase("INSTRUCTOR") || roleStr.equalsIgnoreCase("ADMIN")) {
            throw new IllegalArgumentException("Public self-registration is disabled for Instructors and Admins. Please contact your Administrator.");
        }

        Role role = roleRepository.findByName(roleStr.toUpperCase())
                .orElseThrow(() -> new IllegalArgumentException("Role not found: " + roleStr));

        if (roleStr.equalsIgnoreCase("INSTRUCTOR")) {
            Instructor inst = new Instructor();
            inst.setUsername(request.getUsername());
            inst.setEmail(request.getEmail());
            inst.setPassword(passwordEncoder.encode(request.getPassword()));
            inst.setRole(role);
            inst.setFullName(request.getFullName());
            inst.setPhoneNumber(request.getPhoneNumber());
            inst.setProfessionalTitle(request.getProfessionalTitle());
            inst.setExperienceYears(request.getExperienceYears());
            inst.setHighestQualification(request.getHighestQualification());
            inst.setSkills(request.getSkills());
            inst.setPortfolioUrl(request.getPortfolioUrl());
            inst.setGovernmentId(request.getGovernmentId());
            inst.setResumeUrl(request.getResumeUrl());
            inst.setInterestedCategories(request.getInterestedCategories());
            inst.setBio(request.getBio());
            inst.setPreferredLanguage(request.getPreferredLanguage());
            inst.setThumbnailUrl(request.getThumbnailUrl());
            instructorRepository.save(inst);
            sendWelcomeEmail(inst.getEmail(), inst.getUsername(), inst.getRole().getName());
        } else {
            Student student = new Student();
            student.setUsername(request.getUsername());
            student.setEmail(request.getEmail());
            student.setPassword(passwordEncoder.encode(request.getPassword()));
            student.setRole(role);
            student.setFullName(request.getFullName());
            student.setPhoneNumber(request.getPhoneNumber());
            student.setDateOfBirth(request.getDateOfBirth());
            student.setGender(request.getGender());
            student.setHighestQualification(request.getHighestQualification());
            student.setCollege(request.getCollege());
            student.setCourse(request.getCourse());
            student.setDepartment(request.getDepartment());
            student.setThumbnailUrl(request.getThumbnailUrl());
            student.setBio(request.getBio());
            student.setPreferredLanguage(request.getPreferredLanguage());
            student.setAreasOfInterest(request.getAreasOfInterest());
            studentRepository.save(student);
            sendWelcomeEmail(student.getEmail(), student.getUsername(), student.getRole().getName());
        }

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
        );
        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = tokenProvider.generateToken(authentication);

        return new AuthResponse(jwt, request.getUsername(), request.getEmail(), role.getName());
    }
    
    private void sendWelcomeEmail(String email, String username, String roleName) {
        emailService.sendEmail(
            email,
            "Welcome to LearnSphere!",
            "Hi " + username + ",\n\nWelcome to LearnSphere LMS. We are excited to have you on board as a " + roleName + ".\n\nHappy Learning!"
        );
    }

    private static class ResetCodeEntry {
        final String code;
        final long expiresAt;

        ResetCodeEntry(String code, long expiresAt) {
            this.code = code;
            this.expiresAt = expiresAt;
        }
    }

    private final java.util.concurrent.ConcurrentHashMap<String, ResetCodeEntry> resetCodes = new java.util.concurrent.ConcurrentHashMap<>();

    @Override
    public AuthResponse login(LoginRequest request) {
        String identifier = request.getUsername() != null ? request.getUsername().trim() : "";
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(identifier, request.getPassword())
        );
        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = tokenProvider.generateToken(authentication);

        String authenticatedUsername = authentication.getName();

        Optional<AdminUser> adminOpt = adminUserRepository.findByUsername(authenticatedUsername);
        if (adminOpt.isPresent()) {
            AdminUser admin = adminOpt.get();
            return new AuthResponse(jwt, admin.getUsername(), admin.getEmail(), admin.getRole().getName());
        }

        Optional<Instructor> instOpt = instructorRepository.findByUsername(authenticatedUsername);
        if (instOpt.isPresent()) {
            Instructor inst = instOpt.get();
            return new AuthResponse(jwt, inst.getUsername(), inst.getEmail(), inst.getRole().getName());
        }

        Student student = studentRepository.findByUsername(authenticatedUsername)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        return new AuthResponse(jwt, student.getUsername(), student.getEmail(), student.getRole().getName());
    }

    @Override
    public void forgotPassword(ForgotPasswordRequest request) {
        String identifier = request.getEmail().trim();
        String userEmail = null;
        String username = null;

        // Check in Student, Instructor, Admin
        Optional<Student> studentOpt = studentRepository.findByEmail(identifier);
        if (studentOpt.isEmpty()) studentOpt = studentRepository.findByUsername(identifier);
        if (studentOpt.isPresent()) {
            userEmail = studentOpt.get().getEmail();
            username = studentOpt.get().getUsername();
        } else {
            Optional<Instructor> instOpt = instructorRepository.findByEmail(identifier);
            if (instOpt.isEmpty()) instOpt = instructorRepository.findByUsername(identifier);
            if (instOpt.isPresent()) {
                userEmail = instOpt.get().getEmail();
                username = instOpt.get().getUsername();
            } else {
                Optional<AdminUser> adminOpt = adminUserRepository.findByEmail(identifier);
                if (adminOpt.isEmpty()) adminOpt = adminUserRepository.findByUsername(identifier);
                if (adminOpt.isPresent()) {
                    userEmail = adminOpt.get().getEmail();
                    username = adminOpt.get().getUsername();
                }
            }
        }

        if (userEmail == null) {
            throw new IllegalArgumentException("No account found with provided email/username.");
        }

        // Generate 6-digit OTP
        int randomPin = (int)(Math.random() * 900000) + 100000;
        String otp = String.valueOf(randomPin);
        long expiresAt = System.currentTimeMillis() + (15 * 60 * 1000); // 15 minutes

        resetCodes.put(userEmail.toLowerCase(), new ResetCodeEntry(otp, expiresAt));

        // Send email
        emailService.sendEmail(
            userEmail,
            "LearnSphere Password Reset Code",
            "Hi " + username + ",\n\nYou requested a password reset for your LearnSphere account.\n\nYour 6-digit verification code is:\n" + otp + "\n\nThis code will expire in 15 minutes.\nIf you did not request this reset, please ignore this email."
        );
    }

    @Override
    public void resetPassword(ResetPasswordRequest request) {
        String identifier = request.getEmail().trim().toLowerCase();
        String resetCode = request.getResetCode().trim();
        String newPassword = request.getNewPassword();

        if (newPassword == null || newPassword.trim().length() < 6) {
            throw new IllegalArgumentException("Password must be at least 6 characters.");
        }

        // Find associated email
        String resolvedEmail = identifier;
        if (!resetCodes.containsKey(resolvedEmail)) {
            // Check if username was provided instead of email
            Optional<Student> studentOpt = studentRepository.findByUsername(identifier);
            if (studentOpt.isPresent()) {
                resolvedEmail = studentOpt.get().getEmail().toLowerCase();
            } else {
                Optional<Instructor> instOpt = instructorRepository.findByUsername(identifier);
                if (instOpt.isPresent()) {
                    resolvedEmail = instOpt.get().getEmail().toLowerCase();
                } else {
                    Optional<AdminUser> adminOpt = adminUserRepository.findByUsername(identifier);
                    if (adminOpt.isPresent()) {
                        resolvedEmail = adminOpt.get().getEmail().toLowerCase();
                    }
                }
            }
        }

        ResetCodeEntry entry = resetCodes.get(resolvedEmail);
        if (entry == null) {
            throw new IllegalArgumentException("Invalid or expired reset code. Please request a new code.");
        }

        if (System.currentTimeMillis() > entry.expiresAt) {
            resetCodes.remove(resolvedEmail);
            throw new IllegalArgumentException("Reset code has expired. Please request a new one.");
        }

        if (!entry.code.equals(resetCode)) {
            throw new IllegalArgumentException("Invalid verification code. Please check and try again.");
        }

        // Update password in DB
        String encodedPassword = passwordEncoder.encode(newPassword);
        Optional<Student> studentOpt = studentRepository.findByEmail(resolvedEmail);
        if (studentOpt.isPresent()) {
            Student s = studentOpt.get();
            s.setPassword(encodedPassword);
            studentRepository.save(s);
        } else {
            Optional<Instructor> instOpt = instructorRepository.findByEmail(resolvedEmail);
            if (instOpt.isPresent()) {
                Instructor inst = instOpt.get();
                inst.setPassword(encodedPassword);
                instructorRepository.save(inst);
            } else {
                Optional<AdminUser> adminOpt = adminUserRepository.findByEmail(resolvedEmail);
                if (adminOpt.isPresent()) {
                    AdminUser a = adminOpt.get();
                    a.setPassword(encodedPassword);
                    adminUserRepository.save(a);
                } else {
                    throw new IllegalArgumentException("User account not found.");
                }
            }
        }

        // Clear used code
        resetCodes.remove(resolvedEmail);
    }
}
