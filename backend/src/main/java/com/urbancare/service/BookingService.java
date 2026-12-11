package com.urbancare.service;

import java.awt.print.Book;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;

import com.urbancare.entity.Booking;
import com.urbancare.repository.BookingRepository;

@Service
public class BookingService {
	private final BookingRepository bookingRepository;
	
	public BookingService(BookingRepository bookingRepository) {
		this.bookingRepository = bookingRepository;
	}

	
	public List<Booking> getUserBookings(Long Userid){
		return bookingRepository.findByUserId(Userid);
	}
	
	public Booking saveBooking(Booking booking) {
		return bookingRepository.save(booking);
	}
	public Booking cancelBooking(long bookingId) {
		Booking booking = bookingRepository.findById(bookingId)
				.orElseThrow(()-> new RuntimeException("Booking not found"));
		booking.setStatus("Cancelled");
		return bookingRepository.save(booking);
	}
	public Booking updateBooking(Long bookingId, Booking updateBooking) {
		Booking booking = bookingRepository.findById(bookingId)
				.orElseThrow(()-> new RuntimeException("Booking not found"));
		
		booking.setService(updateBooking.getService());
		booking.setDescription(updateBooking.getDescription());
		booking.setDate(updateBooking.getDate());
		booking.setTime(updateBooking.getTime());
		booking.setPrice(updateBooking.getPrice());
		booking.setStatus(updateBooking.getStatus());
		
		return bookingRepository.save(booking);
	}
	public void deleteBooking(Long bookingId) {
		Booking booking = bookingRepository.findById(bookingId)
				.orElseThrow(()-> new RuntimeException("Booking not found"));
		bookingRepository.delete(booking);
		
	}
	
	
}
