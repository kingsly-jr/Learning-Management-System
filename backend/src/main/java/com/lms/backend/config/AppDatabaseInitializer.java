package com.lms.backend.config;

import com.lms.backend.entity.AdminUser;
import com.lms.backend.entity.Role;
import com.lms.backend.repository.AdminUserRepository;
import com.lms.backend.repository.RoleRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AppDatabaseInitializer implements CommandLineRunner {

    private final AdminUserRepository adminUserRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    public AppDatabaseInitializer(AdminUserRepository adminUserRepository,
                                  RoleRepository roleRepository,
                                  PasswordEncoder passwordEncoder) {
        this.adminUserRepository = adminUserRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
    }

    private Role seedRole(String name) {
        return roleRepository.findByName(name)
                .orElseGet(() -> roleRepository.save(new Role(name)));
    }

    @Override
    public void run(String... args) {
        System.out.println("=================================================");
        System.out.println("AppDatabaseInitializer starting...");

        Role adminRole = seedRole("ADMIN");
        seedRole("INSTRUCTOR");
        seedRole("STUDENT");

        adminUserRepository.findByUsername("kingsly").ifPresentOrElse(admin -> {
            if (admin.getRole() == null) {
                admin.setRole(adminRole);
                adminUserRepository.save(admin);
            }
            System.out.println("Admin user kingsly already exists. Leaving password unchanged.");
        }, () -> {
            System.out.println("Admin user kingsly not found. Seeding now...");
            AdminUser admin = new AdminUser();
            admin.setUsername("kingsly");
            admin.setEmail("kingsly@learnsphere.com");
            admin.setPassword(passwordEncoder.encode("pass@123"));
            admin.setRole(adminRole);
            adminUserRepository.save(admin);
            System.out.println("Admin user kingsly successfully saved!");
        });

        System.out.println("=================================================");
        System.out.println("SEEDING COMPLETE");
        System.out.println("=================================================");
    }
}
