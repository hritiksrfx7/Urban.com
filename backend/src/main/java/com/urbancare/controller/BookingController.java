package com.urbancare.controller;


import com.urbancare.repository.BookingRepository;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;

import com.urbancare.entity.Booking;
import com.urbancare.service.BookingService;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

private final BookingRepository bookingRepository;
private final BookingService bookingService;


public BookingController (BookingService bookingService, BookingRepository bookingRepository) {
	this.bookingService = bookingService;
	this.bookingRepository = bookingRepository;
}
@GetMapping("/user/{userId}")

public List<Booking> getUseBookings(
		 @PathVariable Long userId
		){
	return bookingService.getUserBookings(userId);
}
@GetMapping("/all")

public List<Booking> getAllBookings() {
    return bookingRepository.findAll();
}
@PostMapping
public Booking createBooking(@RequestBody Booking booking) {
	return bookingService.saveBooking(booking);

}

@PatchMapping("/{bookingId}/cancel")
public Booking cancelBooking(@PathVariable Long bookingId) {
    return bookingService.cancelBooking(bookingId);
}

  @PutMapping("/{bookingId}")
  public Booking updateBooking(@PathVariable Long bookingId, @RequestBody Booking updateBooking) {
	  return bookingService.updateBooking(bookingId,updateBooking);
  }
  @DeleteMapping("/{bookingId}")
  public void deleteBooking(@PathVariable Long bookingId) {
	  bookingService.deleteBooking(bookingId);
  }
}

