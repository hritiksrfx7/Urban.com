import React, { useCallback, useEffect, useRef, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Bell } from "lucide-react";
import { API_BASE } from "../config";

// Spring LocalDateTime can arrive as an array [y, m, d, h, mi, s]
const toDate = (value) => {
  if (!value) return null;

  if (Array.isArray(value)) {
    const [y, m, d, h = 0, mi = 0, s = 0] = value;
    return new Date(y, m - 1, d, h, mi, s);
  }

  const date = new Date(value);
  return isNaN(date.getTime()) ? null : date;
};

const timeAgo = (value) => {
  const date = toDate(value);
  if (!date) return "";

  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);

  if (seconds < 60) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hr ago`;

  return date.toLocaleDateString();
};

const getUser = () => {
  try {
    return JSON.parse(localStorage.getItem("urbancare_user") || "null");
  } catch {
    return null;
  }
};

// scroll = true  -> dark navbar style (customer navbar after scrolling)
const NotificationBell = ({ scroll = false }) => {
  const navigate = useNavigate();
  const wrapperRef = useRef(null);

  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);

  const authConfig = useCallback(() => {
    const user = getUser();
    if (!user?.token) return null;
    return { headers: { Authorization: `Bearer ${user.token}` } };
  }, []);

  const loadNotifications = useCallback(async () => {
    const config = authConfig();
    if (!config) return;

    try {
      const response = await axios.get(`${API_BASE}/api/notifications`, config);

      setItems(Array.isArray(response.data?.items) ? response.data.items : []);
      setUnread(Number(response.data?.unread) || 0);
    } catch (error) {
      console.log("Notification fetch error:", error.message);
    }
  }, [authConfig]);

  // Load now, then every 10 seconds
  useEffect(() => {
    loadNotifications();

    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        loadNotifications();
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [loadNotifications]);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleToggle = () => {
    const next = !open;
    setOpen(next);
    if (next) loadNotifications();
  };

  const handleMarkAllRead = async () => {
    const config = authConfig();
    if (!config) return;

    try {
      await axios.put(`${API_BASE}/api/notifications/read-all`, {}, config);
      setItems((prev) => prev.map((n) => ({ ...n, seen: true })));
      setUnread(0);
    } catch (error) {
      console.log("Mark all read error:", error.message);
    }
  };

  const handleOpenItem = async (item) => {
    const config = authConfig();

    if (config && !item.seen) {
      try {
        await axios.put(
          `${API_BASE}/api/notifications/${item.id}/read`,
          {},
          config
        );
        setItems((prev) =>
          prev.map((n) => (n.id === item.id ? { ...n, seen: true } : n))
        );
        setUnread((count) => Math.max(0, count - 1));
      } catch (error) {
        console.log("Mark read error:", error.message);
      }
    }

    setOpen(false);

    if (item.link) navigate(item.link);
  };

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={handleToggle}
        aria-label="Notifications"
        className={`relative flex h-10 w-10 items-center justify-center rounded-xl border transition-all duration-300 ${
          scroll
            ? "border-white/10 text-gray-200 hover:bg-white/10"
            : "border-gray-200 text-gray-700 hover:bg-gray-100"
        }`}
      >
        <Bell size={19} />

        {unread > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-[70] mt-3 w-80 max-w-[85vw] overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl">
          <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
            <h3 className="text-sm font-bold text-gray-900">Notifications</h3>

            {unread > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="text-xs font-semibold text-[#39765C] hover:underline"
              >
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto">
            {items.length === 0 ? (
              <p className="px-4 py-10 text-center text-sm text-gray-400">
                No notifications yet.
              </p>
            ) : (
              items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleOpenItem(item)}
                  className={`flex w-full items-start gap-3 border-b border-gray-50 px-4 py-3 text-left transition hover:bg-gray-50 ${
                    item.seen ? "bg-white" : "bg-[#F1F7F2]"
                  }`}
                >
                  <span
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                      item.seen ? "bg-transparent" : "bg-green-500"
                    }`}
                  />

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-gray-900">
                      {item.title}
                    </p>

                    <p className="mt-0.5 line-clamp-2 text-xs text-gray-600">
                      {item.message}
                    </p>

                    <p className="mt-1 text-[10px] text-gray-400">
                      {timeAgo(item.createdAt)}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;