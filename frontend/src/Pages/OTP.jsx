
import React, { useRef, useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { API_BASE } from "../config";

const OTP = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const inputRefs = useRef([]);
  const otpRequestedFor = useRef(null);
  const otpSendInProgressRef = useRef(false);
  const verifyInProgressRef = useRef(false);
  const bookingCreatedRef = useRef(false);
  const mountedRef = useRef(false);

  const fullName = location.state?.fullname;
  const mobileNumber = location.state?.mobilenumber;
  const serviceId = location.state?.serviceId;
  const selectedDate = location.state?.selectedDate;
  const selectedTime = location.state?.selectedTime;
  const userId = location.state?.userId;

  // Logged-in user
  const loggedInUser = (() => {
    try {
      return JSON.parse(
        localStorage.getItem("urbancare_user") || "null"
      );
    } catch {
      return null;
    }
  })();

  const currentUserId = userId || loggedInUser?.id;

  const customerName =
    location.state?.customerName ||
    fullName ||
    loggedInUser?.fullName ||
    "";

  // States
  const [service, setService] = useState(null);

  const [emailId, setEmailId] = useState(
    location.state?.emailId || loggedInUser?.email || ""
  );

  const [otpDigits, setOtpDigits] = useState([
    "", "", "", "", "", ""
  ]);

  const [error, setError] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [resending, setResending] = useState(false);
  const [otpSent, setOtpSent] = useState(false);

  // Mounted status
  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Image URL
  const getImageUrl = (image) => {
    if (!image) return "";

    if (image.startsWith("http")) {
      return image;
    }

    const base = API_BASE.replace(/\/$/, "");

    return `${base}${image.startsWith("/") ? "" : "/"}${image}`;
  };

  // Fetch registered user email
  useEffect(() => {
    if (!currentUserId) return;

    let active = true;

    const fetchUserEmail = async () => {
      try {
        const response = await axios.get(
          `${API_BASE}/api/users/${currentUserId}`
        );

        console.log("User Profile:", response.data);

        const registeredEmail =
          response.data?.email ||
          response.data?.Email ||
          "";

        if (active) {
          setEmailId(
            registeredEmail ||
            location.state?.emailId ||
            loggedInUser?.email ||
            ""
          );
        }
      } catch (err) {
        console.log("Email fetch error:", err);

        if (active) {
          setEmailId(
            location.state?.emailId ||
            loggedInUser?.email ||
            ""
          );
        }
      }
    };

    fetchUserEmail();

    return () => {
      active = false;
    };
  }, [currentUserId]);

  // Fetch service details
  useEffect(() => {
    if (!serviceId) {
      setError("Service ID not found. Please select a service again.");
      return;
    }

    let active = true;

    const fetchService = async () => {
      try {
        const response = await axios.get(
          `${API_BASE}/api/services/all`
        );

        const services = Array.isArray(response.data)
          ? response.data
          : [];

        const foundService = services.find(
          (item) => String(item.id) === String(serviceId)
        );

        if (active) {
          setService(foundService || null);

          if (!foundService) {
            setError("Service details are not available.");
          }
        }
      } catch (err) {
        console.log("Service fetch error:", err);

        if (active) {
          setError("Unable to load service details.");
        }
      }
    };

    fetchService();

    return () => {
      active = false;
    };
  }, [serviceId]);

  // Send OTP automatically
  useEffect(() => {
    if (!currentUserId) {
      setError("User not found. Please login again.");
      return;
    }

    const requestId = String(currentUserId);

    // Prevent duplicate requests in React StrictMode
    if (otpRequestedFor.current === requestId) {
      return;
    }

    otpRequestedFor.current = requestId;

    const sendInitialOtp = async () => {
      try {
        otpSendInProgressRef.current = true;
        setSendingOtp(true);
        setError("");

        const response = await axios.post(
          `${API_BASE}/api/otp/send/${currentUserId}`
        );

        console.log("OTP sent:", response.data);

        if (mountedRef.current) {
          setOtpSent(true);
        }
      } catch (err) {
        console.log("OTP send error:", err);

        otpRequestedFor.current = null;

        if (mountedRef.current) {
          setOtpSent(false);

          setError(
            err.response?.data?.message ||
            "Unable to send OTP. Please try again."
          );
        }
      } finally {
        otpSendInProgressRef.current = false;

        if (mountedRef.current) {
          setSendingOtp(false);
        }
      }
    };

    sendInitialOtp();
  }, [currentUserId]);

  // OTP input change
  const handleOtpChange = (index, value) => {
    const digits = value.replace(/\D/g, "").slice(0, 6);

    if (!digits) {
      const updated = [...otpDigits];
      updated[index] = "";

      setOtpDigits(updated);
      setError("");
      return;
    }

    const updated = [...otpDigits];

    digits.split("").forEach((digit, i) => {
      if (index + i < 6) {
        updated[index + i] = digit;
      }
    });

    setOtpDigits(updated);
    setError("");

    const nextIndex = Math.min(index + digits.length, 5);

    inputRefs.current[nextIndex]?.focus();
  };

  // Paste OTP
  const handleOtpPaste = (e) => {
    e.preventDefault();

    const pastedOtp = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    if (!pastedOtp) return;

    const updated = ["", "", "", "", "", ""];

    pastedOtp.split("").forEach((digit, index) => {
      updated[index] = digit;
    });

    setOtpDigits(updated);
    setError("");

    inputRefs.current[
      Math.min(pastedOtp.length, 5)
    ]?.focus();
  };

  // Backspace and arrow navigation
  const handleOtpKeyDown = (e, index) => {
    if (
      e.key === "Backspace" &&
      !otpDigits[index] &&
      index > 0
    ) {
      inputRefs.current[index - 1]?.focus();
    }

    if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }

    if (e.key === "ArrowRight" && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  // Resend OTP
  const handleResendOtp = async () => {
    if (!currentUserId) {
      setError("Please login again.");
      return;
    }

    // Prevent multiple resend requests
    if (otpSendInProgressRef.current || verifyInProgressRef.current) {
      return;
    }

    try {
      otpSendInProgressRef.current = true;

      setResending(true);
      setError("");
      setOtpSent(false);

      const response = await axios.post(
        `${API_BASE}/api/otp/send/${currentUserId}`
      );

      console.log("Resend OTP response:", response.data);

      if (!mountedRef.current) return;

      setOtpDigits(["", "", "", "", "", ""]);
      setOtpSent(true);

      alert("New OTP sent successfully!");

      inputRefs.current[0]?.focus();

    } catch (err) {
      console.log("Resend OTP error:", err);

      if (mountedRef.current) {
        setError(
          err.response?.data?.message ||
          "Unable to resend OTP. Please try again."
        );
      }
    } finally {
      otpSendInProgressRef.current = false;

      if (mountedRef.current) {
        setResending(false);
      }
    }
  };

  // Verify OTP and save booking
  const handleVerify = async () => {
    // Prevent double click and duplicate booking
    if (
      verifyInProgressRef.current ||
      bookingCreatedRef.current
    ) {
      return;
    }

    const enteredOtp = otpDigits.join("");

    if (enteredOtp.length !== 6) {
      setError("Please enter all 6 digits.");
      return;
    }

    if (!currentUserId) {
      setError("Please login again.");
      return;
    }

    if (!service) {
      setError("Service details are not available.");
      return;
    }

    if (!selectedDate || !selectedTime) {
      setError("Booking date or time is missing.");
      return;
    }

    if (!otpSent) {
      setError("Please request OTP before verification.");
      return;
    }

    if (otpSendInProgressRef.current) {
      setError("Please wait until OTP sending is completed.");
      return;
    }

    try {
      verifyInProgressRef.current = true;

      setVerifying(true);
      setError("");

      // Step 1: Verify OTP
      try {
        const verifyResponse = await axios.post(
          `${API_BASE}/api/otp/verify/${currentUserId}`,
          {
            otp: enteredOtp
          }
        );

        console.log("OTP verified:", verifyResponse.data);

      } catch (verifyError) {
        console.log("OTP verification error:", verifyError);

        if (verifyError.response?.status === 400) {
          throw new Error("Invalid or Expired OTP.");
        }

        throw new Error(
          verifyError.response?.data?.message ||
          "OTP verification failed. Please try again."
        );
      }

      // Step 2: Prepare booking
      const newBooking = {
        userId: currentUserId,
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

      console.log("Booking saved:", bookingResponse.data);

      // Mark booking as created
      bookingCreatedRef.current = true;

      // Step 4: Navigate to confirmation
      if (mountedRef.current) {
        navigate("/booking-confirmation", {
          state: {
            ...location.state,
            customerName,
            emailId,
            mobileNumber,
            serviceName: service.name,
            serviceImage: service.image,
            servicePrice: service.price,
            booking: bookingResponse.data
          }
        });
      }

    } catch (err) {
      console.log("Booking error:", err);

      if (mountedRef.current) {
        setError(
          err.message ||
          "Something went wrong. Please try again."
        );
      }

    } finally {
      verifyInProgressRef.current = false;

      if (mountedRef.current) {
        setVerifying(false);
      }
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F5F6F8] px-6 py-8">

      {/* Breadcrumb */}
      <p className="text-xs text-gray-500">
        Home / Service Details / Address / OTP Verification
      </p>

      {/* Heading */}
      <h1 className="mt-10 text-2xl font-bold text-gray-900">
        Verify your Email Address
      </h1>

      <p className="mt-2 text-sm text-gray-500">
        Enter the OTP sent to your registered Email Address
        to confirm your booking.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">

        {/* Booking Summary */}
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-lg shadow-slate-200/60">

          <div className="bg-gradient-to-r from-teal-900 to-teal-700 px-6 py-5">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-2xl text-white">
                ▤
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

            {/* Date and Time */}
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

        {/* OTP Verification */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 md:col-span-2">

          <h2 className="text-xl font-bold text-gray-900">
            OTP Verification
          </h2>

          <p className="mt-3 text-sm text-gray-500">
            We've sent a 6-digit OTP to your registered email.
          </p>

          {/* Email */}
          <p className="mt-2 break-all font-semibold text-teal-700">
            {emailId || "Fetching registered email..."}
          </p>

          {/* OTP status */}
          <p className="mt-2 text-xs text-gray-500">
            {sendingOtp
              ? "Sending OTP..."
              : otpSent
                ? "OTP request sent successfully."
                : ""}
          </p>

          <p className="mt-6 text-sm font-semibold text-gray-700">
            Enter Verification Code
          </p>

          {/* OTP Inputs */}
          <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-center">

            <div className="flex flex-wrap gap-3">
              {otpDigits.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => {
                    inputRefs.current[index] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  autoComplete={index === 0 ? "one-time-code" : "off"}
                  maxLength={6}
                  value={digit}
                  onChange={(e) =>
                    handleOtpChange(index, e.target.value)
                  }
                  onPaste={index === 0 ? handleOtpPaste : undefined}
                  onKeyDown={(e) =>
                    handleOtpKeyDown(e, index)
                  }
                  className="h-14 w-14 rounded-2xl border border-slate-400 bg-gradient-to-br from-slate-500 to-slate-700 text-center text-2xl font-bold text-white shadow-md outline-none transition-all duration-300 hover:border-teal-400 focus:border-teal-400 focus:ring-2 focus:ring-teal-200"
                />
              ))}
            </div>

            {/* Security information */}
            <div className="w-full rounded-xl border border-gray-200 bg-[#F7F8F7] p-4 lg:ml-4 lg:max-w-55">

              <h3 className="text-xs font-bold text-green-600">
                Your information is safe
              </h3>

              <p className="mt-2 text-xs leading-5 text-gray-500">
                OTP verification helps protect your booking
                and contact details.
              </p>
            </div>
          </div>

          {/* Resend OTP */}
          <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">

            <span className="text-gray-500">
              Didn't receive the OTP?
            </span>

            <button
              onClick={handleResendOtp}
              type="button"
              disabled={
                resending ||
                sendingOtp ||
                verifying
              }
              className="font-semibold text-emerald-700 underline decoration-transparent underline-offset-4 transition-all hover:text-emerald-900 hover:underline disabled:cursor-not-allowed disabled:opacity-50"
            >
              {resending ? "Sending..." : "Resend OTP"}
            </button>
          </div>

          {/* Verify Button */}
          <button
            onClick={handleVerify}
            disabled={
              verifying ||
              !service ||
              sendingOtp ||
              !otpSent
            }
            className="mt-8 w-3/5 rounded-md bg-[#261313] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition duration-200 hover:bg-[#3A2020] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {verifying
              ? "Please Wait..."
              : "Verify & Confirm Booking →"}
          </button>

          {/* Error */}
          {error && (
            <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

        </div>
      </div>
    </div>
  );
};

export default OTP;
