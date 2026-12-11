
package com.urbancare.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.urbancare.entity.User;
import com.urbancare.repository.UserRepository;

@Configuration
public class AdminConfig {

    @Bean
    CommandLineRunner createAdmin(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.admin.email}") String adminEmail,
            @Value("${app.admin.password}") String adminPassword) {

        return args -> {

            if (!userRepository.existsByEmail(adminEmail)) {

                User admin = new User();

                admin.setFullName("UrbanCare Admin");
                admin.setEmail(adminEmail);
                admin.setMobile("9999999999");
                admin.setPassword(
                    passwordEncoder.encode(adminPassword)
                );
                admin.setRole("ADMIN");

                userRepository.save(admin);

                System.out.println("Admin account created successfully!");
            }
        };
    }
}
