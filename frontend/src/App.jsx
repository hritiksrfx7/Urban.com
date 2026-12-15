
import React from "react";
import {
  BrowserRouter,
  Route,
  Routes
} from "react-router-dom";

import Layout from "./Layout/Layout";
import AdminLayout from "./Layout/AdminLayout";


import Home from "./Pages/Home";
import Detailing from "./Pages/Detailing";
import Address from "./Pages/Address";
import OTP from "./Pages/OTP";
import BookingConfirmation from "./Pages/BookingConfirmation";
import Mybookings from "./Pages/Mybookings";
import Signup from "./Pages/Signup";
import Login from "./Pages/Login";
import ForgotPassword from "./Pages/ForgotPassword";
import ForgotPasswordOtp from "./Pages/ForgotPasswordOtp";
import ResetPassword from "./Pages/ResetPassword";
import Profile from "./Pages/Profile";
import EditProfile from "./Pages/EditProfile";
import CustomerSupport from "./Pages/CustomerSupport";
import Service from "./Pages/Service";
import HelpSupport from "./Pages/HelpSupport";
import Chat from "./Pages/Chat";

// Admin Pages
import AdminDashboard from "./Pages/Admin/AdminDashboard";
import AdminCustomer from "./Pages/Admin/AdminCustomer";
import AdminBookings from "./Pages/Admin/AdminBookings";
import AdminServices from "./Pages/Admin/AdminService";
import AdminSettings from "./Pages/Admin/AdminSetting";
import AdminMessages from "./Pages/Admin/AdminMessage";

const App = () => {
  return (
    <BrowserRouter>
      <Routes>

        {/* Authentication */}
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Customer Layout */}
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/home" element={<Home />} />

          <Route path="/address" element={<Address />} />
          <Route path="/otp" element={<OTP />} />
          <Route
            path="/booking-confirmation"
            element={<BookingConfirmation />}
          />

          <Route path="/detailing" element={<Detailing />} />
          <Route path="/mybooking" element={<Mybookings />} />

          <Route
            path="/forgot-password-otp"
            element={<ForgotPasswordOtp />}
          />

          <Route path="/profile" element={<Profile />} />
          <Route path="/editprofile" element={<EditProfile />} />

          <Route
            path="/customer-support"
            element={<CustomerSupport />}
          />

          <Route path="/service" element={<Service />} />
          <Route path="/help-support" element={<HelpSupport />} />
          <Route path="/chat" element={<Chat />} />
        </Route>

        {/* Admin Layout */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />

          <Route
            path="admin-messages"
            element={<AdminMessages />}
          />

          <Route
            path="admin-setting"
            element={<AdminSettings />}
          />

          <Route
            path="admin-customer"
            element={<AdminCustomer />}
          />

          <Route
            path="admin-service"
            element={<AdminServices />}
          />

          <Route
            path="admin-bookings"
            element={<AdminBookings />}
          />
        </Route>

      </Routes>
    </BrowserRouter>
  );
};

export default App;
