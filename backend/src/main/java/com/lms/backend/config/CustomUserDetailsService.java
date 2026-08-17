package com.lms.backend.config;

import com.lms.backend.entity.Student;
import com.lms.backend.entity.Instructor;
import com.lms.backend.entity.AdminUser;
import com.lms.backend.repository.StudentRepository;
import com.lms.backend.repository.InstructorRepository;
import com.lms.backend.repository.AdminUserRepository;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.*;
import org.springframework.stereotype.Service;
import java.util.Collections;
import java.util.Optional;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final StudentRepository studentRepository;
    private final InstructorRepository instructorRepository;
    private final AdminUserRepository adminUserRepository;

    public CustomUserDetailsService(StudentRepository studentRepository, InstructorRepository instructorRepository, AdminUserRepository adminUserRepository) {
        this.studentRepository = studentRepository;
        this.instructorRepository = instructorRepository;
        this.adminUserRepository = adminUserRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String identifier) throws UsernameNotFoundException {
        // Try finding in admin_users table first (by username or email)
        Optional<AdminUser> adminOpt = adminUserRepository.findByUsername(identifier);
        if (adminOpt.isEmpty()) {
            adminOpt = adminUserRepository.findByEmail(identifier);
        }
        if (adminOpt.isPresent()) {
            AdminUser admin = adminOpt.get();
            return new org.springframework.security.core.userdetails.User(
                    admin.getUsername(),
                    admin.getPassword(),
                    Collections.singletonList(new SimpleGrantedAuthority("ROLE_" + admin.getRole().getName()))
            );
        }

        // Try finding in instructor table (by username or email)
        Optional<Instructor> instOpt = instructorRepository.findByUsername(identifier);
        if (instOpt.isEmpty()) {
            instOpt = instructorRepository.findByEmail(identifier);
        }
        if (instOpt.isPresent()) {
            Instructor inst = instOpt.get();
            return new org.springframework.security.core.userdetails.User(
                    inst.getUsername(),
                    inst.getPassword(),
                    Collections.singletonList(new SimpleGrantedAuthority("ROLE_" + inst.getRole().getName()))
            );
        }

        // Otherwise find in student table (by username or email)
        Optional<Student> studentOpt = studentRepository.findByUsername(identifier);
        if (studentOpt.isEmpty()) {
            studentOpt = studentRepository.findByEmail(identifier);
        }
        Student student = studentOpt
                .orElseThrow(() -> new UsernameNotFoundException("User not found with username or email: " + identifier));

        return new org.springframework.security.core.userdetails.User(
                student.getUsername(),
                student.getPassword(),
                Collections.singletonList(new SimpleGrantedAuthority("ROLE_" + student.getRole().getName()))
        );
    }
}
