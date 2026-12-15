import React, { useEffect, useState } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Check, Clock } from "lucide-react";
import { API_BASE } from "../config";

const TIME_SLOTS = ["09:00 AM", "11:00 AM", "01:00 PM", "03:00 PM", "05:00 PM"];

const Detailing = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const serviceId = location.state?.serviceId;

  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedTime, setSelectedTime] = useState("");
  const [selectedDate, setSelectedDate] = useState("");

  const today = new Date().toLocaleDateString("en-CA");

  useEffect(() => {
    if (!serviceId) {
      setLoading(false);
      return;
    }

    axios
      .get(`${API_BASE}/api/services/all`)
      .then((response) => {
        const foundService = response.data.find(
          (item) => String(item.id) === String(serviceId)
        );

        setService(foundService || null);
      })
      .catch((error) => {
        console.error("Service fetch error:", error);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [serviceId]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-gray-500">
        Loading service...
      </div>
    );
  }

  if (!service) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
        <h2 className="text-2xl font-bold text-gray-800">Service Not Found</h2>
        <button
          onClick={() => navigate("/service")}
          className="mt-4 rounded-lg bg-blue-800 px-6 py-2 text-white hover:bg-blue-900"
        >
          Back to Services
        </button>
      </div>
    );
  }

  const imageUrl = service.image
    ? service.image.startsWith("http")
      ? service.image
      : `${API_BASE}${service.image}`
    : "";

  const handleBooking = () => {
    const loggedInUser = localStorage.getItem("urbancare_user");

    if (!loggedInUser) {
      alert("Please login first");
      navigate("/login");
      return;
    }

    if (!selectedDate || !selectedTime) {
      alert("Please select date and time");
      return;
    }

    navigate("/address", {
      state: {
        serviceId: service.id,
        selectedTime,
        selectedDate,
      },
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      <div className="mx-auto max-w-6xl px-0 sm:px-6 sm:py-8">

        {/* Back button */}
        <button
          onClick={() => navigate(-1)}
          className="mb-3 ml-4 mt-3 flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-blue-800 sm:ml-0 sm:mt-0"
        >
          <ArrowLeft size={18} /> Back
        </button>

        <div className="overflow-hidden bg-white shadow-sm sm:rounded-3xl sm:border sm:border-gray-100 lg:grid lg:grid-cols-2">

          {/* Image */}
          <div className="h-60 bg-gray-100 sm:h-80 lg:h-full lg:min-h-[520px]">
            {imageUrl && (
              <img
                src={imageUrl}
                alt={service.name}
                className="h-full w-full object-cover"
              />
            )}
          </div>

          {/* Details */}
          <div className="p-5 sm:p-8">
            <p className="text-sm font-medium text-blue-800">
              Professional Home Service
            </p>

            <h1 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">
              {service.name}
            </h1>

            <p className="mt-2 text-lg font-semibold text-blue-800">
              From ₹{service.price}
            </p>

            {service.description && (
              <p className="mt-3 text-sm leading-6 text-gray-600">
                {service.description}
              </p>
            )}

            {service.duration && (
              <p className="mt-3 flex items-center gap-2 text-sm text-gray-500">
                <Clock size={16} /> {service.duration}
              </p>
            )}

            {/* What's included */}
            {(service.features || []).length > 0 && (
              <div className="mt-5 rounded-2xl bg-gray-50 p-4">
                <h2 className="mb-3 font-semibold text-gray-900">
                  What's Included
                </h2>

                <ul className="space-y-2.5">
                  {service.features.map((feature, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-3 text-sm text-gray-700"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-green-500 text-white">
                        <Check size={12} strokeWidth={3} />
                      </span>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Date */}
            <div className="mt-6">
              <label className="mb-2 block text-sm font-semibold text-gray-900">
                Select Date
              </label>
              <input
                type="date"
                value={selectedDate}
                min={today}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full rounded-xl border border-gray-200 p-3 text-sm outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* Time slots */}
            <div className="mt-5">
              <label className="mb-2 block text-sm font-semibold text-gray-900">
                Select Time
              </label>
              <div className="flex flex-wrap gap-2">
                {TIME_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setSelectedTime(slot)}
                    className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                      selectedTime === slot
                        ? "border-blue-800 bg-blue-800 text-white"
                        : "border-gray-200 bg-white text-gray-700 hover:border-blue-300"
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleBooking}
              className="mt-7 w-full rounded-xl bg-blue-800 py-3.5 font-semibold text-white shadow-lg transition hover:bg-blue-900"
            >
              Book Now →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Detailing;