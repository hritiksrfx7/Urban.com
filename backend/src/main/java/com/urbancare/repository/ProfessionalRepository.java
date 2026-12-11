package com.urbancare.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.urbancare.entity.Professional;

public interface ProfessionalRepository extends JpaRepository<Professional, Long> {

}
