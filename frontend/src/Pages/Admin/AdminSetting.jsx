
import React, { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE } from "../../config";

import {
  User,
  LockKeyhole,
  Globe,
  Camera,
  Save,
  Mail,
  Phone,
  ShieldCheck,
} from "lucide-react";

const API = `${API_BASE}/api`;
const SERVER_URL = `${API_BASE}`;

// IMAGE URL
const getImageUrl = (image) => {
  if (!image) return "";

  const imagePath = image.startsWith("http")
    ? image
    : `${SERVER_URL}${image.startsWith("/") ? "" : "/"}${image}`;

  // Prevent browser from showing cached old image
  return `${imagePath}${imagePath.includes("?") ? "&" : "?"}v=${Date.now()}`;
};

// ERROR MESSAGE HELPER
const getErrorMessage = (err, fallback) => {
  const data = err.response?.data;

  if (typeof data === "string") return data;
  if (data?.message) return data.message;

  return err.message || fallback;
};

const AdminSettings = () => {
  const [activeTab, setActiveTab] = useState("profile");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // LOGGED-IN ADMIN
  const [loggedUser, setLoggedUser] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("urbancare_user") || "{}"
      );
    } catch {
      return {};
    }
  });

  const adminId = loggedUser.id;
  const token = loggedUser.token;

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  // PROFILE STATE
  const [profile, setProfile] = useState({
    full_name: loggedUser.fullName || "",
    email: loggedUser.email || "",
    mobile: loggedUser.mobile || "",
    role: loggedUser.role || "ADMIN",
    profile_image: loggedUser.profileImage || "",
  });

  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(
    getImageUrl(loggedUser.profileImage)
  );

  // PASSWORD STATE
  const [password, setPassword] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  // GENERAL SETTINGS STATE
  const [general, setGeneral] = useState({
    websiteName: "UrbanCare",
    supportEmail: "support@urbancare.com",
    supportPhone: "+91 9876543210",
  });

  // NOTIFICATION STATE
  const [notifications, setNotifications] = useState({
    bookings: true,
    customers: true,
    professionals: true,
    updates: false,
  });

  // TABS
  const tabs = [
    { id: "profile", label: "Admin Profile", icon: User },
    { id: "security", label: "Security", icon: LockKeyhole },
    { id: "general", label: "General Settings", icon: Globe },
  ];

  // LOAD ADMIN PROFILE
  useEffect(() => {
    const fetchProfile = async () => {
      if (!adminId || !token) {
        setError("Admin login details not found. Please login again.");
        return;
      }

      // Show locally saved details first
      setProfile({
        full_name: loggedUser.fullName || "",
        email: loggedUser.email || "",
        mobile: loggedUser.mobile || "",
        role: loggedUser.role || "ADMIN",
        profile_image: loggedUser.profileImage || "",
      });

      setImagePreview(getImageUrl(loggedUser.profileImage));

      try {
        const response = await axios.get(
          `${API}/users/${adminId}`,
          { headers }
        );

        const data = response.data;

        const profileImage =
          data.profileImage || loggedUser.profileImage || "";

        setProfile({
          full_name: data.fullName || "",
          email: data.email || "",
          mobile: data.mobile || "",
          role: data.role || "ADMIN",
          profile_image: profileImage,
        });

        setImagePreview(getImageUrl(profileImage));

        // Keep latest user details in localStorage
        const updatedUser = {
          ...loggedUser,
          id: data.id || adminId,
          fullName: data.fullName || loggedUser.fullName,
          email: data.email || loggedUser.email,
          mobile: data.mobile || loggedUser.mobile,
          role: data.role || loggedUser.role,
          profileImage: profileImage,
        };

        localStorage.setItem(
          "urbancare_user",
          JSON.stringify(updatedUser)
        );

        setLoggedUser(updatedUser);
      } catch (err) {
        console.error("Profile loading error:", err);

        // Local profile remains visible if API returns 403
        if (err.response?.status === 403) {
          setError(
            "Profile API access denied. Showing saved profile details. Backend authorization needs to be fixed."
          );
        } else {
          setError(getErrorMessage(err, "Unable to load admin profile."));
        }
      }
    };

    fetchProfile();
  }, [adminId, token]);

  // LOAD GENERAL SETTINGS
  useEffect(() => {
    const fetchSettings = async () => {
      if (!adminId || !token) return;

      try {
        const response = await axios.get(
          `${API}/admin/settings/${adminId}`,
          { headers }
        );

        const data = response.data;

        setGeneral({
          websiteName: data.websiteName || "UrbanCare",
          supportEmail: data.supportEmail || "",
          supportPhone: data.supportPhone || "",
        });

        setNotifications({
          bookings: data.bookings ?? true,
          customers: data.customers ?? true,
          professionals: data.professionals ?? true,
          updates: data.updates ?? false,
        });
      } catch (err) {
        console.error("Settings loading error:", err);

        setError(
          getErrorMessage(err, "Unable to load settings.")
        );
      }
    };

    fetchSettings();
  }, [adminId, token]);

  // PROFILE INPUT HANDLER
  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // IMAGE HANDLER
  const handleImageChange = (e) => {
    const selectedFile = e.target.files?.[0];

    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("image/")) {
      setError("Please select a valid image.");
      e.target.value = "";
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5MB.");
      e.target.value = "";
      return;
    }

    setImage(selectedFile);

    // Show newly selected image immediately
    const previewUrl = URL.createObjectURL(selectedFile);
    setImagePreview(previewUrl);

    setError("");
    setMessage("");
  };

  // SAVE PROFILE
  const handleSaveProfile = async () => {
    setMessage("");
    setError("");

    if (!adminId || !token) {
      setError("Please login again.");
      return;
    }

    if (!profile.full_name.trim() || !profile.email.trim()) {
      setError("Name and email are required.");
      return;
    }

    try {
      setLoading(true);

      // UPDATE PROFILE
      const response = await axios.put(
        `${API}/users/${adminId}`,
        {
          fullName: profile.full_name,
          email: profile.email,
          mobile: profile.mobile,
        },
        { headers }
      );

      const updatedUser = response.data || {};

      let latestProfileImage =
        updatedUser.profileImage || profile.profile_image;

      // UPDATE LOCAL STORAGE
      const updatedLocalUser = {
        ...loggedUser,
        id: updatedUser.id || adminId,
        fullName: updatedUser.fullName || profile.full_name,
        email: updatedUser.email || profile.email,
        mobile: updatedUser.mobile || profile.mobile,
        role: updatedUser.role || profile.role,
        profileImage: latestProfileImage,
      };

      // Update token if backend returns a new token
      if (updatedUser.token) {
        updatedLocalUser.token = updatedUser.token;
      }

      localStorage.setItem(
        "urbancare_user",
        JSON.stringify(updatedLocalUser)
      );

      setLoggedUser(updatedLocalUser);

      // UPLOAD PROFILE IMAGE IF SELECTED
      if (image) {
        const formData = new FormData();
        formData.append("file", image);

        const imageResponse = await axios.post(
          `${API}/users/${adminId}/upload-profile-image`,
          formData,
          {
            headers: {
              Authorization: `Bearer ${updatedLocalUser.token}`,
              "Content-Type": "multipart/form-data",
            },
          }
        );

        const imageData = imageResponse.data;

        const imagePath =
          typeof imageData === "string"
            ? imageData
            : imageData?.profileImage ||
              imageData?.imageUrl ||
              imageData?.path;

        if (!imagePath) {
          throw new Error(
            "Image upload response did not contain an image path."
          );
        }

        latestProfileImage = imagePath;

        setProfile((prev) => ({
          ...prev,
          profile_image: imagePath,
        }));

        setImagePreview(getImageUrl(imagePath));

        const latestUser = {
          ...updatedLocalUser,
          profileImage: imagePath,
        };

        localStorage.setItem(
          "urbancare_user",
          JSON.stringify(latestUser)
        );

        setLoggedUser(latestUser);
        setImage(null);
      } else {
        setProfile((prev) => ({
          ...prev,
          full_name: updatedUser.fullName || prev.full_name,
          email: updatedUser.email || prev.email,
          mobile: updatedUser.mobile || prev.mobile,
          role: updatedUser.role || prev.role,
          profile_image: latestProfileImage || prev.profile_image,
        }));
      }

      window.dispatchEvent(new Event("urban-auth-change"));

      setMessage("Profile updated successfully!");
    } catch (err) {
      console.error("Profile update error:", err);

      setError(
        getErrorMessage(err, "Unable to update profile.")
      );
    } finally {
      setLoading(false);
    }
  };

  // PASSWORD INPUT HANDLER
  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPassword((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // UPDATE PASSWORD
  const handleUpdatePassword = async () => {
    setMessage("");
    setError("");

    if (
      !password.currentPassword ||
      !password.newPassword ||
      !password.confirmPassword
    ) {
      setError("Please fill all password fields.");
      return;
    }

    if (password.newPassword.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (password.newPassword !== password.confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.put(
        `${API}/users/${adminId}/change-password`,
        {
          currentPassword: password.currentPassword,
          newPassword: password.newPassword,
        },
        { headers }
      );

      setMessage(
        typeof response.data === "string"
          ? response.data
          : "Password updated successfully!"
      );

      setPassword({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      console.error("Password update error:", err);

      setError(
        getErrorMessage(err, "Unable to update password.")
      );
    } finally {
      setLoading(false);
    }
  };

  // GENERAL SETTINGS INPUT HANDLER
  const handleGeneralChange = (e) => {
    const { name, value } = e.target;

    setGeneral((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // SAVE GENERAL SETTINGS AND NOTIFICATIONS
  const handleSaveGeneral = async () => {
    setMessage("");
    setError("");

    if (!general.websiteName.trim()) {
      setError("Website name is required.");
      return;
    }

    if (!general.supportEmail.trim()) {
      setError("Support email is required.");
      return;
    }

    try {
      setLoading(true);

      const settingsData = {
        websiteName: general.websiteName,
        supportEmail: general.supportEmail,
        supportPhone: general.supportPhone,
        bookings: notifications.bookings,
        customers: notifications.customers,
        professionals: notifications.professionals,
        updates: notifications.updates,
      };

      const response = await axios.put(
        `${API}/admin/settings/${adminId}`,
        settingsData,
        { headers }
      );

      const data = response.data;

      setGeneral({
        websiteName: data.websiteName || "UrbanCare",
        supportEmail: data.supportEmail || "",
        supportPhone: data.supportPhone || "",
      });

      setNotifications({
        bookings: data.bookings ?? true,
        customers: data.customers ?? true,
        professionals: data.professionals ?? true,
        updates: data.updates ?? false,
      });

      setMessage("Settings saved successfully!");
    } catch (err) {
      console.error("Save settings error:", err);

      setError(
        getErrorMessage(err, "Unable to save settings.")
      );
    } finally {
      setLoading(false);
    }
  };

  // NOTIFICATION HANDLER
  const toggleNotification = (key) => {
    setNotifications((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  return (
    <div className="min-h-screen bg-slate-50 p-5 md:p-8">

      {/* HEADER */}
      <div className="mb-8">
        <p className="text-sm font-medium text-indigo-600 mb-2">
          ADMIN PANEL / SETTINGS
        </p>

        <h1 className="text-3xl font-bold text-slate-800">
          Settings
        </h1>

        <p className="text-slate-500 mt-2">
          Manage your account, preferences and website settings.
        </p>
      </div>

      {/* SUCCESS MESSAGE */}
      {message && (
        <div className="mb-5 rounded-xl bg-green-50 border border-green-200 text-green-700 px-4 py-3">
          {message}
        </div>
      )}

      {/* ERROR MESSAGE */}
      {error && (
        <div className="mb-5 rounded-xl bg-red-50 border border-red-200 text-red-600 px-4 py-3">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* SIDEBAR */}
        <div className="lg:col-span-3">
          <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-sm">

            <p className="px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Settings Menu
            </p>

            <div className="space-y-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;

                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setMessage("");
                      setError("");
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${
                      activeTab === tab.id
                        ? "bg-indigo-50 text-indigo-600"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <Icon size={19} />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* HELP CARD */}
          <div className="mt-5 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-700 p-5 text-white">
            <ShieldCheck size={28} className="mb-4" />

            <h3 className="font-semibold text-lg">
              Account Protection
            </h3>

            <p className="text-sm text-indigo-100 mt-2 leading-6">
              Keep your admin account secure by updating your password regularly.
            </p>
          </div>
        </div>

        {/* MAIN CONTENT */}
        <div className="lg:col-span-9">

          {/* PROFILE */}
          {activeTab === "profile" && (
            <div className="space-y-6">

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 md:p-8">

                <div className="mb-7">
                  <h2 className="text-xl font-bold text-slate-800">
                    Admin Profile
                  </h2>

                  <p className="text-sm text-slate-500 mt-1">
                    Manage your personal account information.
                  </p>
                </div>

                {/* PROFILE IMAGE */}
                <div className="flex flex-col sm:flex-row items-center gap-5 mb-8 pb-8 border-b border-slate-100">

                  <div className="relative">
                    <div className="w-24 h-24 rounded-full bg-indigo-100 overflow-hidden flex items-center justify-center text-indigo-600 text-3xl font-bold">

                      {imagePreview ? (
                        <img
                          key={imagePreview}
                          src={imagePreview}
                          alt="Admin Profile"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        profile.full_name?.charAt(0)?.toUpperCase() || "A"
                      )}

                    </div>

                    <label className="absolute bottom-0 right-0 bg-indigo-600 text-white p-2 rounded-full border-4 border-white cursor-pointer">
                      <Camera size={15} />

                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <div className="text-center sm:text-left">
                    <h3 className="text-lg font-semibold text-slate-800">
                      {profile.full_name || "Admin User"}
                    </h3>

                    <p className="text-sm text-slate-500">
                      Administrator
                    </p>

                    <span className="inline-flex mt-2 px-3 py-1 rounded-full bg-green-50 text-green-600 text-xs font-semibold">
                      Active Account
                    </span>
                  </div>
                </div>

                {/* PROFILE FIELDS */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Full Name
                    </label>

                    <input
                      type="text"
                      name="full_name"
                      value={profile.full_name}
                      onChange={handleProfileChange}
                      className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Email Address
                    </label>

                    <div className="relative">
                      <Mail
                        size={18}
                        className="absolute left-4 top-3.5 text-slate-400"
                      />

                      <input
                        type="email"
                        name="email"
                        value={profile.email}
                        onChange={handleProfileChange}
                        className="w-full border border-slate-200 rounded-xl pl-11 pr-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Phone Number
                    </label>

                    <div className="relative">
                      <Phone
                        size={18}
                        className="absolute left-4 top-3.5 text-slate-400"
                      />

                      <input
                        type="text"
                        name="mobile"
                        value={profile.mobile}
                        onChange={handleProfileChange}
                        className="w-full border border-slate-200 rounded-xl pl-11 pr-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Role
                    </label>

                    <input
                      type="text"
                      value={profile.role}
                      readOnly
                      className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 text-slate-500 outline-none"
                    />
                  </div>

                </div>

                <div className="flex justify-end mt-8">
                  <button
                    onClick={handleSaveProfile}
                    disabled={loading}
                    className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-6 py-3 rounded-xl font-medium transition"
                  >
                    <Save size={17} />
                    {loading ? "Saving..." : "Save Changes"}
                  </button>
                </div>

              </div>
            </div>
          )}

          {/* SECURITY */}
          {activeTab === "security" && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 md:p-8">

              <h2 className="text-xl font-bold text-slate-800">
                Account Security
              </h2>

              <p className="text-sm text-slate-500 mt-1 mb-8">
                Update your password to keep your account secure.
              </p>

              <div className="space-y-5 max-w-xl">

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Current Password
                  </label>

                  <input
                    type="password"
                    name="currentPassword"
                    value={password.currentPassword}
                    onChange={handlePasswordChange}
                    placeholder="Enter current password"
                    className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    New Password
                  </label>

                  <input
                    type="password"
                    name="newPassword"
                    value={password.newPassword}
                    onChange={handlePasswordChange}
                    placeholder="Enter new password"
                    className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Confirm New Password
                  </label>

                  <input
                    type="password"
                    name="confirmPassword"
                    value={password.confirmPassword}
                    onChange={handlePasswordChange}
                    placeholder="Confirm new password"
                    className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

              </div>

              <button
                onClick={handleUpdatePassword}
                disabled={loading}
                className="mt-8 flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-6 py-3 rounded-xl font-medium transition"
              >
                <LockKeyhole size={17} />
                {loading ? "Updating..." : "Update Password"}
              </button>

            </div>
          )}

          {/* GENERAL SETTINGS */}
          {activeTab === "general" && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 md:p-8">

              <h2 className="text-xl font-bold text-slate-800">
                General Settings
              </h2>

              <p className="text-sm text-slate-500 mt-1 mb-8">
                Manage your UrbanCare website information.
              </p>

              <div className="space-y-5 max-w-xl">

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Website Name
                  </label>

                  <input
                    type="text"
                    name="websiteName"
                    value={general.websiteName}
                    onChange={handleGeneralChange}
                    className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Support Email
                  </label>

                  <input
                    type="email"
                    name="supportEmail"
                    value={general.supportEmail}
                    onChange={handleGeneralChange}
                    className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Support Phone
                  </label>

                  <input
                    type="text"
                    name="supportPhone"
                    value={general.supportPhone}
                    onChange={handleGeneralChange}
                    className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-indigo-500"
                  />
                </div>

              </div>

              <button
                onClick={handleSaveGeneral}
                disabled={loading}
                className="mt-8 flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-6 py-3 rounded-xl font-medium transition"
              >
                <Save size={17} />
                {loading ? "Saving..." : "Save Settings"}
              </button>

              {/* NOTIFICATIONS */}
              <div className="mt-10 pt-8 border-t border-slate-100">

                <h3 className="text-lg font-semibold text-slate-800 mb-5">
                  Notification Preferences
                </h3>

                <div className="space-y-5">

                  {[
                    {
                      key: "bookings",
                      label: "New Booking Notifications",
                    },
                    {
                      key: "customers",
                      label: "Customer Updates",
                    },
                    {
                      key: "professionals",
                      label: "Professional Updates",
                    },
                    {
                      key: "updates",
                      label: "Website Updates",
                    },
                  ].map((item) => (
                    <div
                      key={item.key}
                      className="flex items-center justify-between gap-4"
                    >

                      <span className="text-sm font-medium text-slate-700">
                        {item.label}
                      </span>

                      <button
                        type="button"
                        onClick={() => toggleNotification(item.key)}
                        aria-pressed={notifications[item.key]}
                        className={`w-12 h-6 rounded-full relative transition ${
                          notifications[item.key]
                            ? "bg-indigo-600"
                            : "bg-slate-300"
                        }`}
                      >
                        <span
                          className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${
                            notifications[item.key]
                              ? "left-7"
                              : "left-1"
                          }`}
                        />
                      </button>

                    </div>
                  ))}

                </div>
              </div>

              {/* SAVE NOTIFICATIONS */}
              <button
                onClick={handleSaveGeneral}
                disabled={loading}
                className="mt-6 flex items-center gap-2 border border-indigo-600 text-indigo-600 hover:bg-indigo-50 disabled:opacity-50 px-6 py-3 rounded-xl font-medium transition"
              >
                <Save size={17} />
                {loading
                  ? "Saving..."
                  : "Save Notification Preferences"}
              </button>

            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default AdminSettings;
