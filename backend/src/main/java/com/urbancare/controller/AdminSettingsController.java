package com.urbancare.controller;

import org.springframework.web.bind.annotation.*;
import com.urbancare.dto.AdminSettingsDto;
import com.urbancare.service.AdminSettingsService;

@RestController
@RequestMapping("/api/admin/settings")
public class AdminSettingsController {

    private final AdminSettingsService settingsService;

    public AdminSettingsController(AdminSettingsService settingsService) {
        this.settingsService = settingsService;
    }

    @GetMapping("/{adminId}")
    public AdminSettingsDto getSettings(@PathVariable Long adminId) {
        return settingsService.getSettings(adminId);
    }

    @PutMapping("/{adminId}")
    public AdminSettingsDto saveSettings(
            @PathVariable Long adminId,
            @RequestBody AdminSettingsDto dto) {
        return settingsService.saveSettings(adminId, dto);
    }
}