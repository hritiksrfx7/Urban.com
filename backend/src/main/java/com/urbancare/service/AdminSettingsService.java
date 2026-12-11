
package com.urbancare.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.urbancare.dto.AdminSettingsDto;
import com.urbancare.entity.AdminSettings;
import com.urbancare.entity.User;
import com.urbancare.repository.AdminSettingsRepository;
import com.urbancare.repository.UserRepository;

@Service
public class AdminSettingsService {

    private final AdminSettingsRepository settingsRepository;
    private final UserRepository userRepository;

    public AdminSettingsService(
            AdminSettingsRepository settingsRepository,
            UserRepository userRepository) {

        this.settingsRepository = settingsRepository;
        this.userRepository = userRepository;
    }

    // CHECK ADMIN
    private User validateAdmin(Long adminId) {

        if (adminId == null) {
            throw new RuntimeException("Admin ID is required");
        }

        User admin = userRepository.findById(adminId)
                .orElseThrow(() ->
                        new RuntimeException("Admin not found"));

        if (!"ADMIN".equalsIgnoreCase(admin.getRole())) {
            throw new RuntimeException(
                    "Access denied. Admin only."
            );
        }

        return admin;
    }

    // GET SETTINGS
    @Transactional
    public AdminSettingsDto getSettings(Long adminId) {

        validateAdmin(adminId);

        AdminSettings settings = settingsRepository
                .findByAdminId(adminId)
                .orElseGet(() -> createDefaultSettings(adminId));

        return convertToDto(settings);
    }

    // CREATE DEFAULT SETTINGS
    private AdminSettings createDefaultSettings(Long adminId) {

        AdminSettings settings = new AdminSettings();

        settings.setAdminId(adminId);
        settings.setWebsiteName("UrbanCare");
        settings.setSupportEmail("support@urbancare.com");
        settings.setSupportPhone("+91 9876543210");

        settings.setBookings(true);
        settings.setCustomers(true);
        settings.setProfessionals(true);
        settings.setUpdates(false);

        return settingsRepository.save(settings);
    }

    // SAVE SETTINGS
    @Transactional
    public AdminSettingsDto saveSettings(
            Long adminId,
            AdminSettingsDto dto) {

        validateAdmin(adminId);

        if (dto == null) {
            throw new RuntimeException("Settings data is required");
        }

        if (dto.getWebsiteName() == null ||
                dto.getWebsiteName().trim().isEmpty()) {

            throw new RuntimeException(
                    "Website name is required"
            );
        }

        if (dto.getSupportEmail() == null ||
                dto.getSupportEmail().trim().isEmpty()) {

            throw new RuntimeException(
                    "Support email is required"
            );
        }

        AdminSettings settings = settingsRepository
                .findByAdminId(adminId)
                .orElseGet(() -> {
                    AdminSettings newSettings = new AdminSettings();
                    newSettings.setAdminId(adminId);
                    return newSettings;
                });

        settings.setWebsiteName(dto.getWebsiteName().trim());

        settings.setSupportEmail(
                dto.getSupportEmail().trim().toLowerCase()
        );

        settings.setSupportPhone(dto.getSupportPhone());

        settings.setBookings(dto.isBookings());
        settings.setCustomers(dto.isCustomers());
        settings.setProfessionals(dto.isProfessionals());
        settings.setUpdates(dto.isUpdates());

        AdminSettings savedSettings =
                settingsRepository.save(settings);

        return convertToDto(savedSettings);
    }

    // ENTITY TO DTO
    private AdminSettingsDto convertToDto(
            AdminSettings settings) {

        AdminSettingsDto dto = new AdminSettingsDto();

        dto.setWebsiteName(settings.getWebsiteName());
        dto.setSupportEmail(settings.getSupportEmail());
        dto.setSupportPhone(settings.getSupportPhone());

        dto.setBookings(settings.isBookings());
        dto.setCustomers(settings.isCustomers());
        dto.setProfessionals(settings.isProfessionals());
        dto.setUpdates(settings.isUpdates());

        return dto;
    }
}
