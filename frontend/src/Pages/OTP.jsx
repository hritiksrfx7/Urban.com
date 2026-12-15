
import React, { useRef, useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { API_BASE } from "../config";

const OTP = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const inputRefs = useRef([]);

  const fullName = location.state?.fullname;
  const mobileNumber = location.state?.mobilenumber;
  
  const serviceId = location.state?.serviceId;
  const selectedDate = location.state?.selectedDate;
  const selectedTime = location.state?.selectedTime;
  const userId = location.state?.userId;
  const [emailId, setEmailId] = useState(
  location.state?.emailId || ""
);
  console.log("OTP Page Location State:", location.state);
   console.log("Email ID:", emailId);
  

  const loggedInUser = JSON.parse(
    localStorage.getItem("urbancare_user") || "null"
  );

  const currentUserId = userId || loggedInUser?.id;

  const customerName =
    location.state?.customerName || fullName || "";

  const [service, setService] = useState(null);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [otpDigits, setOtpDigits] = useState([
    "", "", "", "", "", ""
  ]);
  const [verifying, setVerifying] = useState(false);

  // Fetch service from database
  useEffect(() => {
    if (!serviceId) return;

    axios
      .get(`${API_BASE}/api/services/all`)
      .then((response) => {
        const foundService = response.data.find(
          (item) => String(item.id) === String(serviceId)
        );

        setService(foundService || null);
      })
      .catch((err) => {
        console.log("Service fetch error:", err);
        setError("Unable to load service details.");
      });
  }, [serviceId]);

  // Send OTP
  useEffect(() => {
    if (!currentUserId) {
      setError("User not found. Please login again.");
      return;
    }

    axios
      .post(`${API_BASE}/api/otp/send/${currentUserId}`)
      .then((res) => {
        console.log("OTP sent:", res.data);
      })
      .catch((err) => {
        console.log("OTP send error:", err);
        setError("Unable to send OTP. Please try again.");
      });
  }, [currentUserId]);

  // Verify OTP and save booking
  const handleVerify = async () => {
    const enteredOtp = otpDigits.join("");

    if (enteredOtp.length !== 6) {
      setError("Please enter all 6 digits");
      return;
    }

    if (!service) {
      setError("Service details are not available.");
      return;
    }

    if (!currentUserId) {
      setError("Please login again.");
      return;
    }

    try {
      setVerifying(true);
      setError("");

      // Step 1: Verify OTP
      await axios.post(
        `${API_BASE}/api/otp/verify/${currentUserId}`,
        {
          otp: enteredOtp
        }
      );

      // Step 2: Prepare booking data
      const newBooking = {
        userId: loggedInUser?.id || currentUserId,
        service: service.name,
        description: service.description || "",
        image: service.image || "",
        date: selectedDate,
        time: selectedTime,
        price: Number(service.price) || 0,
        status: "Upcoming"
      };

    

      // Step 3: Save booking
      const bookingResponse = await axios.post(
        `${API_BASE}/api/bookings`,
        newBooking
      );

      // Step 4: Navigate to confirmation
      navigate("/booking-confirmation", {
        state: {
          ...location.state,
          customerName,
          serviceName: service.name,
          serviceImage: service.image,
          servicePrice: service.price,
          booking: bookingResponse.data
        }
      });

    } catch (err) {
      console.log("Booking error:", err);

      if (err.response?.status === 400) {
        setError("Invalid or Expired OTP");
      } else {
        setError(
          err.response?.data?.message ||
          "Something went wrong. Please try again."
        );
      }
    } finally {
      setVerifying(false);
    }
  };

  // Resend OTP
  const handleResendOtp = () => {
    setError("");

    axios
      .post(`${API_BASE}/api/otp/send/${currentUserId}`)
      .then((res) => {
        console.log(res.data);
        setOtpDigits(["", "", "", "", "", ""]);
        setOtp("");
        alert("New OTP sent successfully");

        inputRefs.current[0]?.focus();
      })
      .catch((err) => {
        console.log(err);
        setError("Unable to resend OTP. Please try again.");
      });
  };

  // Image URL
  const getImageUrl = (image) => {
    if (!image) return "";

    return image.startsWith("http")
      ? image
      : `${API_BASE}${image.startsWith("/") ? "" : "/"}${image}`;
  };

  return (
    <>
      <div className="min-h-screen w-full bg-[#F5F6F8] px-6 py-8">

        <p className="text-xs text-gray-500">
          Home / Service Details / Address / OTP Verification
        </p>

        <h1 className="mt-10 text-2xl font-bold text-gray-900">
          Verify your Email Address
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Enter the OTP sent to your Email Address to confirm your booking.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">

          {/* Booking Summary */}
          <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-lg shadow-slate-200/60">

            <div className="bg-linear-to-r from-teal-900 to-teal-700 px-6 py-5">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-2xl text-white">
                  <span>▤</span>
                </div>

                <h2 className="text-xl font-bold tracking-tight text-white">
                  Booking Summary
                </h2>
              </div>
            </div>

            <div className="space-y-5 p-6">

              {/* Service */}
              <div className="border-b border-gray-100 pb-5">

                {service?.image ? (
                  <img
                    src={getImageUrl(service.image)}
                    alt={service.name}
                    className="mb-4 h-36 w-full rounded-xl object-cover"
                  />
                ) : (
                  <div className="mb-4 flex h-36 items-center justify-center rounded-xl bg-teal-50 text-3xl">
                    🔧
                  </div>
                )}

                <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                  Service
                </p>

                <p className="mt-1 text-lg font-bold text-gray-900">
                  {service?.name || "Loading service..."}
                </p>

                <p className="mt-1 text-sm text-gray-500">
                  {service?.duration || ""}
                </p>
              </div>

              {/* Date & Time */}
              <div className="flex items-center gap-4 border-b border-gray-100 pb-5">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-teal-50 text-2xl">
                  📅
                </div>

                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                    Date & Time
                  </p>

                  <p className="mt-1 text-lg font-bold text-gray-900">
                    {selectedDate || "Date not selected"}
                  </p>

                  <p className="mt-1 text-sm font-medium text-gray-500">
                    {selectedTime || "Time not selected"}
                  </p>
                </div>
              </div>

              {/* Price */}
              <div className="flex items-center gap-4 rounded-2xl bg-gradient-to-r from-teal-50 to-emerald-50 p-5">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-teal-700 text-3xl font-bold text-white shadow-md">
                  ₹
                </div>

                <div className="border-l border-teal-200 pl-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-teal-800/80">
                    Starting Price
                  </p>

                  <p className="mt-1 text-3xl font-extrabold text-teal-900">
                    ₹{service?.price ?? "—"}
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* OTP Verification Card */}
          <div className="rounded-xl border border-gray-200 bg-white p-6 md:col-span-2">

            <h2 className="text-xl font-bold text-gray-900">
              OTP Verification
            </h2>

            <p className="mt-3 text-sm text-gray-500">
              We've sent a 6-digit OTP to your Email Address
            </p>

            <p className="mt-2 font-semibold text-teal-700">
               {emailId || "Email id"}
            </p>

            <p className="mt-6 text-sm font-semibold text-gray-700">
              Enter Verification Code
            </p>

            <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-center">

              <div className="flex flex-wrap gap-3">
                {otpDigits.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => (inputRefs.current[index] = el)}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    className="h-14 w-14 rounded-2xl border border-slate-400 bg-gradient-to-br from-slate-500 to-slate-700 text-center text-2xl font-bold text-white shadow-md outline-none transition-all duration-300 hover:-translate-y-1 hover:border-teal-400 focus:border-teal-400"
                    onChange={(e) => {
                      const value = e.target.value
                        .replace(/\D/g, "")
                        .slice(-1);

                      const updated = [...otpDigits];
                      updated[index] = value;

                      setOtpDigits(updated);
                      setOtp(updated.join(""));
                      setError("");

                      if (value && index < 5) {
                        inputRefs.current[index + 1]?.focus();
                      }
                    }}
                    onKeyDown={(e) => {
                      if (
                        e.key === "Backspace" &&
                        !otpDigits[index] &&
                        index > 0
                      ) {
                        inputRefs.current[index - 1]?.focus();
                      }
                    }}
                  />
                ))}
              </div>

              <div className="ml-10 w-full rounded-xl border border-gray-200 bg-[#F7F8F7] p-4 lg:max-w-55">
                <h3 className="text-xs font-bold text-green-600">
                  Your information is safe
                </h3>

                <p className="mt-2 text-xs leading-5 text-gray-500">
                  OTP verification helps protect
                  <br />
                  your booking and contact details.
                </p>
              </div>

            </div>

            {/* Resend OTP */}
            <div className="mt-5 flex items-center gap-2 text-sm">
              <span className="text-gray-500">
                Didn't receive the OTP?
              </span>

              <button
                onClick={handleResendOtp}
                type="button"
                className="font-semibold text-emerald-700 underline decoration-transparent underline-offset-4 transition-all duration-200 hover:text-emerald-900 hover:underline"
              >
                Resend OTP
              </button>
            </div>

            {/* Verify Button */}
            <button
              onClick={handleVerify}
              disabled={verifying || !service}
              className="mt-8 w-3/5 rounded-md bg-[#261313] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition duration-200 hover:bg-[#3A2020] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {verifying ? "Please Wait..." : "Verify & Confirm Booking →"}
            </button>

            {error && (
              <p className="mt-3 text-sm text-red-600">
                {error}
              </p>
            )}

          </div>
        </div>
      </div>
    </>
  );
};

export default OTP;
