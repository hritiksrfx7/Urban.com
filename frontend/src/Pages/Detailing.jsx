
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";
import { API_BASE } from "../config";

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
      <div className="min-h-screen flex items-center justify-center">
        Loading service...
      </div>
    );
  }

  if (!service) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <h2 className="text-2xl font-bold text-gray-800">
          Service Not Found
        </h2>
        <button
          onClick={() => navigate("/services")}
          className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg"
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
        selectedDate
      }
    });
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] p-8">
      <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

          <div>
            {imageUrl && (
              <img
                src={imageUrl}
                alt={service.name}
                className="w-full h-80 object-cover rounded-2xl"
              />
            )}
          </div>

          <div className="flex flex-col justify-center">
            <p className="text-sm text-blue-600 font-medium">
              Professional Home Service
            </p>

            <h1 className="text-3xl font-bold mt-2">
              {service.name}
            </h1>

            <p className="text-gray-600 mt-3">
              {service.description}
            </p>

            <p className="text-2xl font-bold mt-4">
              ₹{service.price}
            </p>

            <h2 className="text-lg font-semibold mt-5">
              What's Included
            </h2>

            <ul className="mt-2 space-y-2">
              {(service.features || []).map((feature, index) => (
                <li key={index} className="text-gray-600">
                  ✓ {feature}
                </li>
              ))}
            </ul>

            <p className="mt-4 text-gray-600">
              Duration: {service.duration}
            </p>

            <div className="mt-6">
              <label className="block font-medium mb-2">
                Select Date
              </label>

              <input
                type="date"
                value={selectedDate}
                min={today}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full border rounded-lg p-3"
              />
            </div>

            <div className="mt-4">
              <label className="block font-medium mb-2">
                Select Time
              </label>

              <select
                value={selectedTime}
                onChange={(e) => setSelectedTime(e.target.value)}
                className="w-full border rounded-lg p-3"
              >
                <option value="">Choose a time slot</option>
                <option value="09:00 AM">09:00 AM</option>
                <option value="11:00 AM">11:00 AM</option>
                <option value="01:00 PM">01:00 PM</option>
                <option value="03:00 PM">03:00 PM</option>
                <option value="05:00 PM">05:00 PM</option>
              </select>
            </div>

            <button
              onClick={handleBooking}
              className="mt-6 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold"
            >
              Continue to Booking →
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Detailing;
