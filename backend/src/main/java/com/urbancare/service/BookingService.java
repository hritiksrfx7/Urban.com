package com.urbancare.service;

import java.util.List;
import java.util.Objects;

import org.springframework.stereotype.Service;

import com.urbancare.entity.Booking;
import com.urbancare.entity.User;
import com.urbancare.repository.BookingRepository;
import com.urbancare.repository.UserRepository;

@Service
public class BookingService {

	private final BookingRepository bookingRepository;
	private final NotificationService notificationService;
	private final UserRepository userRepository;

	public BookingService(BookingRepository bookingRepository,
			NotificationService notificationService,
			UserRepository userRepository) {
		this.bookingRepository = bookingRepository;
		this.notificationService = notificationService;
		this.userRepository = userRepository;
	}

	public List<Booking> getUserBookings(Long Userid) {
		return bookingRepository.findByUserId(Userid);
	}

	public Booking saveBooking(Booking booking) {
		Booking saved = bookingRepository.save(booking);

		// Customer
		notificationService.create(
				saved.getUserId(),
				"BOOKING",
				"Booking placed",
				"Your booking for " + saved.getService() + " has been placed.",
				"/mybooking");

		// All admins
		notifyAdmins("New booking",
				"A new booking for " + saved.getService() + " was placed.");

		return saved;
	}

	public Booking cancelBooking(long bookingId) {
		Booking booking = bookingRepository.findById(bookingId)
				.orElseThrow(() -> new RuntimeException("Booking not found"));
		booking.setStatus("Cancelled");
		Booking saved = bookingRepository.save(booking);

		notificationService.create(
				saved.getUserId(),
				"BOOKING",
				"Booking cancelled",
				"Your booking for " + saved.getService() + " was cancelled.",
				"/mybooking");

		notifyAdmins("Booking cancelled",
				"A booking for " + saved.getService() + " was cancelled.");

		return saved;
	}

	public Booking updateBooking(Long bookingId, Booking updateBooking) {
		Booking booking = bookingRepository.findById(bookingId)
				.orElseThrow(() -> new RuntimeException("Booking not found"));

		String oldStatus = booking.getStatus();

		booking.setService(updateBooking.getService());
		booking.setDescription(updateBooking.getDescription());
		booking.setDate(updateBooking.getDate());
		booking.setTime(updateBooking.getTime());
		booking.setPrice(updateBooking.getPrice());
		booking.setStatus(updateBooking.getStatus());

		Booking saved = bookingRepository.save(booking);

		// Tell the customer when the status changes
		if (!Objects.equals(oldStatus, saved.getStatus())) {
			notificationService.create(
					saved.getUserId(),
					"BOOKING",
					"Booking " + saved.getStatus(),
					"Your booking for " + saved.getService()
							+ " is now " + saved.getStatus() + ".",
					"/mybooking");
		}

		return saved;
	}

	public void deleteBooking(Long bookingId) {
		Booking booking = bookingRepository.findById(bookingId)
				.orElseThrow(() -> new RuntimeException("Booking not found"));
		bookingRepository.delete(booking);
	}

	private void notifyAdmins(String title, String message) {
		try {
			for (User admin : userRepository.findByRole("ADMIN")) {
				notificationService.create(
						admin.getId(),
						"BOOKING",
						title,
						message,
						"/admin/admin-bookings");
			}
		} catch (Exception e) {
			System.err.println("Admin notification error: " + e.getMessage());
		}
	}
}