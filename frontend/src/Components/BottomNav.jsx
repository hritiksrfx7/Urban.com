import React, { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { Home, Search, CalendarCheck, MessageCircle, User } from "lucide-react";
import { API_BASE } from "../config";

const getUser = () => {
  try {
    return JSON.parse(localStorage.getItem("urbancare_user") || "null");
  } catch {
    return null;
  }
};

// Sirf phone par dikhta hai (sm se upar hidden)
const BottomNav = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(getUser);

  // Route badalne par ya login/logout hone par user refresh
  useEffect(() => {
    setUser(getUser());
  }, [location.pathname]);

  useEffect(() => {
    const refresh = () => setUser(getUser());
    window.addEventListener("storage", refresh);
    window.addEventListener("urban-auth-change", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("urban-auth-change", refresh);
    };
  }, []);

  const profileImageUrl = user?.profileImage
    ? user.profileImage.startsWith("http")
      ? user.profileImage
      : `${API_BASE}${user.profileImage}`
    : null;

  // Login ke bina Bookings / Chat / Profile par login page khulega
  const go = (e, path, needsLogin) => {
    if (needsLogin && !user) {
      e.preventDefault();
      navigate("/login");
    }
  };

  const items = [
    { to: "/home", label: "Home", icon: Home, needsLogin: false },
    { to: "/service", label: "Services", icon: Search, needsLogin: false },
    { to: "/mybooking", label: "Bookings", icon: CalendarCheck, needsLogin: true },
    { to: "/chat", label: "Chat", icon: MessageCircle, needsLogin: true },
    { to: "/profile", label: "Profile", icon: User, needsLogin: true, isProfile: true },
  ];

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-50 border-t border-gray-200 bg-white/95 backdrop-blur sm:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <ul className="flex h-14 items-center justify-around">
        {items.map(({ to, label, icon: Icon, needsLogin, isProfile }) => (
          <li key={to}>
            <NavLink
              to={to}
              aria-label={label}
              onClick={(e) => go(e, to, needsLogin)}
              className={({ isActive }) =>
                `flex h-12 w-14 items-center justify-center rounded-xl transition ${
                  isActive ? "text-blue-800" : "text-gray-800"
                }`
              }
            >
              {({ isActive }) =>
                isProfile && user ? (
                  <span
                    className={`flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-gray-300 text-xs font-bold text-gray-800 ${
                      isActive ? "ring-2 ring-blue-800" : ""
                    }`}
                  >
                    {profileImageUrl ? (
                      <img
                        src={profileImageUrl}
                        alt="Profile"
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      user.fullName?.charAt(0).toUpperCase() || "U"
                    )}
                  </span>
                ) : (
                  <Icon size={25} strokeWidth={isActive ? 2.8 : 1.8} />
                )
              }
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default BottomNav;