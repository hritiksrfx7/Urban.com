package com.urbancare.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.urbancare.entity.Booking;

public interface BookingRepository extends JpaRepository<Booking,Long> {
	
	List<Booking> findByUserId(Long UserId);

    Optional<Booking> findByIdAndUserId(Long id, Long userId);

}
