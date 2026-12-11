
package com.urbancare.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.urbancare.entity.AdminSettings;

@Repository
public interface AdminSettingsRepository
        extends JpaRepository<AdminSettings, Long> {

    Optional<AdminSettings> findByAdminId(Long adminId);
}
