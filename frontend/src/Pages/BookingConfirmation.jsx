
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { API_BASE } from "../config";

const BookingConfirmation = () => {
  const location = useLocation();

  const booking = location.state?.booking ?? location.state;

  const serviceName =
    booking?.service ||
    booking?.serviceName ||
    "Service";

  const servicePrice =
    booking?.price ?? booking?.servicePrice;

  const serviceImage =
    booking?.image || booking?.serviceImage;

  const imageUrl = serviceImage
    ? serviceImage.startsWith("http")
      ? serviceImage
      : `${API_BASE}${serviceImage.startsWith("/") ? "" : "/"}${serviceImage}`
    : "";

  return (
    <div className="min-h-screen bg-[#F5F6F8] px-5 py-6">

      {/* Confirmation Card */}
      <div className="mx-auto mt-8 max-w-3xl rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-10">

        {/* Success Icon */}
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#252525] text-3xl font-bold text-white">
            ✓
          </div>
        </div>

        {/* Success Message */}
        <h1 className="mt-3 text-center text-2xl font-bold text-gray-900">
          Booking Confirmed!
        </h1>

        <p className="mt-2 text-center text-sm text-gray-500">
          Your service has been successfully booked.
        </p>

        <p className="mt-3 text-center text-xs text-gray-500">
          Booking ID: {booking?.id || booking?.bookingId || "Not available"}
        </p>

        {/* Booking Details */}
        <div className="mt-6 rounded-xl bg-[#F7F7F7] p-5">

          <h2 className="text-sm font-bold text-gray-900">
            Booking Details
          </h2>

          {/* Service Image */}
          {imageUrl && (
            <img
              src={imageUrl}
              alt={serviceName}
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
              className="mt-5 h-52 w-full rounded-xl object-cover"
            />
          )}

          {/* First Row */}
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3">

            <div>
              <p className="text-xs uppercase text-gray-500">
                Service
              </p>

              <p className="mt-1 text-sm font-semibold text-gray-900">
                {serviceName}
              </p>
            </div>

            <div>
              <p className="text-xs uppercase text-gray-500">
                Date & Time
              </p>

              <p className="mt-1 text-sm font-semibold text-gray-900">
                {booking?.date || booking?.selectedDate || "Date not available"}
              </p>

              <p className="mt-1 text-sm font-semibold text-gray-900">
                {booking?.time || booking?.selectedTime || "Time not available"}
              </p>
            </div>

            <div>
              <p className="text-xs uppercase text-gray-500">
                Price
              </p>

              <p className="mt-1 text-sm font-bold text-gray-900">
                {servicePrice != null
                  ? `₹${servicePrice}`
                  : "Not available"}
              </p>
            </div>

          </div>

          {/* Second Row */}
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3">

            <div>
              <p className="text-xs uppercase text-gray-500">
                Status
              </p>

              <p className="mt-1 text-sm font-semibold text-green-700">
                {booking?.status || "Confirmed"}
              </p>
            </div>

          </div>

          {/* Description */}
          {booking?.description && (
            <div className="mt-5 border-t border-gray-200 pt-4">
              <p className="text-xs uppercase text-gray-500">
                Description
              </p>

              <p className="mt-2 text-sm text-gray-700">
                {booking.description}
              </p>
            </div>
          )}

        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">

          <Link
            to="/mybooking"
            className="group relative overflow-hidden rounded-xl bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 px-8 py-3.5 text-center text-sm font-semibold text-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl active:scale-95"
          >
            View My Booking →
          </Link>

          <Link
            to="/home"
            className="group rounded-xl border border-gray-300 bg-white px-8 py-3.5 text-center text-sm font-semibold text-gray-800 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-teal-600 hover:bg-teal-50 hover:text-teal-800 active:scale-95"
          >
            ← Back to Home
          </Link>

        </div>

      </div>
    </div>
  );
};

export default BookingConfirmation;
