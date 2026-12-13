import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { API_BASE } from "../config";
import {
  Home,
  UserRound,
  MessageSquare,
  CalendarDays,
  Search,
  Send,
  Headset,
  MoreVertical,
  Paperclip,
  ShieldCheck
} from "lucide-react";

const API_URL = `${API_BASE}/api/chat`;

// Format message time
const formatTime = (date) => {
  if (!date) return "";

  let formattedDate;

  // Spring Boot LocalDateTime may return an array
  if (Array.isArray(date)) {
    const [year, month, day, hour, minute, second] = date;

    formattedDate = new Date(
      year,
      month - 1,
      day,
      hour,
      minute,
      second || 0
    );
  } else {
    formattedDate = new Date(date);
  }

  if (isNaN(formattedDate.getTime())) return "";

  return formattedDate.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  });
};

const Chat = () => {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [search, setSearch] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [adminId, setAdminId] = useState(null);

  // Login Authentication
  useEffect(() => {
    const savedUser = localStorage.getItem("urbancare_user");

    if (!savedUser) {
      navigate("/login", { replace: true });
      return;
    }

    try {
      const userData = JSON.parse(savedUser);

      if (!userData?.id || !userData?.token) {
        localStorage.removeItem("urbancare_user");
        navigate("/login", { replace: true });
        return;
      }

      setUser(userData);

    } catch (error) {
      localStorage.removeItem("urbancare_user");
      navigate("/login", { replace: true });
    }
  }, [navigate]);

  // Find the support admin's id from the backend
  useEffect(() => {
    if (!user?.token) return;

    axios
      .get(`${API_URL}/admin`, {
        headers: { Authorization: `Bearer ${user.token}` }
      })
      .then((response) => setAdminId(response.data.id))
      .catch((error) =>
        console.error(
          "Admin not found:",
          error.response?.data || error.message
        )
      );
  }, [user]);

  // Fetch Conversation From Backend
  useEffect(() => {
    if (!user?.token || !adminId) return;

    const fetchMessages = async () => {
      try {
        const response = await axios.get(
          `${API_URL}/conversation/${adminId}`,
          {
            headers: {
              Authorization: `Bearer ${user.token}`
            }
          }
        );

        const backendMessages = Array.isArray(response.data)
          ? response.data
          : [];

        const formattedMessages = backendMessages.map((msg) => ({
          id: msg.id,
          sender:
            String(msg.senderId) === String(user.id)
              ? "user"
              : "admin",
          text: msg.message,
          time: formatTime(msg.sentAt)
        }));

        setMessages(formattedMessages);

      } catch (error) {
        console.error(
          "Error fetching messages:",
          error.response?.data || error.message
        );
      }
    };

    fetchMessages();

    // Refresh messages every 3 seconds
    const interval = setInterval(fetchMessages, 3000);

    return () => clearInterval(interval);

  }, [user, adminId]);

  // Send Message
  const handleSend = async () => {
    if (!message.trim() || !user || !adminId || isSending) return;

    const messageText = message.trim();

    setIsSending(true);

    try {
      await axios.post(
        `${API_URL}/send`,
        {
          receiverId: adminId,
          message: messageText
        },
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
            "Content-Type": "application/json"
          }
        }
      );

      setMessage("");

      // Fetch updated conversation
      const response = await axios.get(
        `${API_URL}/conversation/${adminId}`,
        {
          headers: {
            Authorization: `Bearer ${user.token}`
          }
        }
      );

      const backendMessages = Array.isArray(response.data)
        ? response.data
        : [];

      const formattedMessages = backendMessages.map((msg) => ({
        id: msg.id,
        sender:
          String(msg.senderId) === String(user.id)
            ? "user"
            : "admin",
        text: msg.message,
        time: formatTime(msg.sentAt)
      }));

      setMessages(formattedMessages);

    } catch (error) {
      console.error(
        "Error sending message:",
        error.response?.data || error.message
      );

      alert("Message send nahi hua. Please try again.");

    } finally {
      setIsSending(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#F5F7F4] px-3 py-5 pt-24 sm:px-6 lg:px-8">

      <div className="mx-auto max-w-[1450px]">

        <div className="grid min-h-[650px] overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-xl lg:grid-cols-[230px_330px_minmax(0,1fr)]">

          {/* LEFT SIDEBAR */}
          <aside className="flex flex-col bg-[#173F37] px-5 py-7 text-white">

            <h1 className="text-2xl font-bold tracking-tight">
              UrbanCare
            </h1>

            <div className="my-8 border-t border-white/20" />

            <nav className="flex flex-col gap-3">

              <Link
                to="/home"
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-200 transition hover:bg-white/10 hover:text-white"
              >
                <Home size={19} />
                Home
              </Link>

              <Link
                to="/profile"
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-200 transition hover:bg-white/10 hover:text-white"
              >
                <UserRound size={19} />
                Profile
              </Link>

              <Link
                to="/chat"
                className="flex items-center gap-3 rounded-xl bg-[#205C4B] px-4 py-3 text-sm font-semibold text-[#8CF0B0]"
              >
                <MessageSquare size={19} />
                Messages
              </Link>

              <Link
                to="/mybooking"
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-200 transition hover:bg-white/10 hover:text-white"
              >
                <CalendarDays size={19} />
                My Bookings
              </Link>

            </nav>

            {/* User Profile */}
            <div className="mt-auto border-t border-white/20 pt-6">

              <div className="flex items-center gap-3">

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#DCEAE0] font-bold text-[#173F37]">
                  {user.fullName?.charAt(0)?.toUpperCase() || "U"}
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">
                    {user.fullName}
                  </p>

                  <p className="mt-1 text-xs text-gray-300">
                    Customer Account
                  </p>
                </div>

              </div>

            </div>

          </aside>

          {/* MIDDLE CONVERSATION PANEL */}
          <section className="flex min-w-0 flex-col border-r border-gray-100 bg-white">

            <div className="p-6">

              <h2 className="text-2xl font-bold text-[#253B32]">
                Messages
              </h2>

              <div className="relative mt-6">

                <Search
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  placeholder="Search conversations"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl bg-[#F3F5F2] py-3.5 pl-11 pr-4 text-sm outline-none transition focus:ring-2 focus:ring-[#B8D0BF]"
                />

              </div>

              <div className="mt-5 flex items-center justify-between">

                <span className="rounded-full bg-[#E2F5E8] px-4 py-1.5 text-sm font-semibold text-[#25834A]">
                  All
                </span>

                <span className="text-xs text-gray-400">
                  1 Conversation
                </span>

              </div>

            </div>

            {/* Admin Conversation */}
            {"UrbanCare Admin".toLowerCase().includes(search.toLowerCase()) && (

              <button
                type="button"
                className="flex items-center gap-3 border-l-4 border-[#438F69] bg-[#F1F7F2] px-5 py-5 text-left transition hover:bg-[#EAF3EC]"
              >

                <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#DCEAE0] text-[#285440]">
                  <Headset size={23} />

                  <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-green-500" />
                </div>

                <div className="min-w-0 flex-1">

                  <div className="flex items-center justify-between gap-2">

                    <h3 className="truncate text-sm font-bold text-[#253B32]">
                      UrbanCare Admin
                    </h3>

                    <span className="text-[10px] text-gray-400">
                      Support
                    </span>

                  </div>

                  <p className="mt-1 truncate text-xs text-gray-500">
                    {messages[messages.length - 1]?.text || "No messages yet"}
                  </p>

                </div>

              </button>

            )}

            {! "UrbanCare Admin".toLowerCase().includes(search.toLowerCase()) && (
              <p className="px-6 py-8 text-center text-sm text-gray-400">
                No conversations found.
              </p>
            )}

            <div className="mt-auto border-t border-gray-100 p-5">

              <div className="rounded-xl bg-[#F5F7F4] p-4">

                <div className="flex items-center gap-2 text-[#3D7655]">
                  <ShieldCheck size={18} />
                  <span className="text-xs font-semibold">
                    Private Conversation
                  </span>
                </div>

                <p className="mt-2 text-xs leading-5 text-gray-500">
                  Your conversation is only between you and UrbanCare Admin.
                </p>

              </div>

            </div>

          </section>

          {/* RIGHT CHAT PANEL */}
          <section className="flex min-w-0 flex-col bg-[#FBFCFA]">

            {/* Chat Header */}
            <div className="flex items-center justify-between border-b border-gray-100 bg-white px-5 py-5 sm:px-7">

              <div className="flex items-center gap-3">

                <div className="relative flex h-12 w-12 items-center justify-center rounded-full bg-[#DCEAE0] text-[#285440]">
                  <Headset size={23} />

                  <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-green-500" />
                </div>

                <div>

                  <h2 className="text-base font-bold text-[#253B32]">
                    UrbanCare Admin
                  </h2>

                  <p className="mt-1 text-xs text-green-600">
                    Support Team
                  </p>

                </div>

              </div>

              <button
                type="button"
                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100"
              >
                <MoreVertical size={21} />
              </button>

            </div>

            {/* Message Area */}
            <div className="flex flex-1 flex-col gap-7 overflow-y-auto p-5 sm:p-7">

              <div className="mx-auto rounded-full bg-[#EFF2ED] px-4 py-2 text-[11px] text-gray-500">
                Today · Your conversation
              </div>

              {messages.length === 0 && (
                <p className="py-8 text-center text-sm text-gray-400">
                  No messages yet. Start a conversation with UrbanCare Admin.
                </p>
              )}

              {messages.map((msg) => (

                <div
                  key={msg.id}
                  className={`flex items-end gap-3 ${
                    msg.sender === "user"
                      ? "justify-end"
                      : "justify-start"
                  }`}
                >

                  {msg.sender === "admin" && (

                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#DCEAE0] text-[#285440]">
                      <Headset size={17} />
                    </div>

                  )}

                  <div className={`max-w-[85%] sm:max-w-[75%] ${
                    msg.sender === "user" ? "text-right" : ""
                  }`}>

                    <p className="mb-2 text-[11px] font-semibold text-gray-400">
                      {msg.sender === "user" ? "You" : "UrbanCare Admin"}
                    </p>

                    <div
                      className={`rounded-2xl px-5 py-3.5 text-sm leading-6 ${
                        msg.sender === "user"
                          ? "rounded-br-sm bg-[#DDECE1] text-[#244333]"
                          : "rounded-bl-sm border border-gray-100 bg-white text-gray-700 shadow-sm"
                      }`}
                    >
                      {msg.text}
                    </div>

                    <p className="mt-2 text-[10px] text-gray-400">
                      {msg.time}
                    </p>

                  </div>

                  {msg.sender === "user" && (

                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#173F37] font-semibold text-white">
                      {user.fullName?.charAt(0)?.toUpperCase() || "U"}
                    </div>

                  )}

                </div>

              ))}

            </div>

            {/* Message Input */}
            <div className="border-t border-gray-100 bg-white p-4 sm:p-6">

              <div className="flex items-center gap-2 rounded-2xl border border-gray-200 bg-[#FAFBF9] p-2 sm:gap-3">

                <button
                  type="button"
                  className="rounded-xl p-2 text-gray-400 transition hover:bg-gray-100"
                >
                  <Paperclip size={19} />
                </button>

                <input
                  type="text"
                  placeholder="Write a message..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSend();
                  }}
                  className="min-w-0 flex-1 bg-transparent px-2 py-3 text-sm outline-none"
                />

                <button
                  type="button"
                  onClick={handleSend}
                  disabled={!message.trim() || isSending}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#173F37] text-white transition hover:bg-[#245849] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Send size={18} />
                </button>

              </div>

              <p className="mt-3 text-center text-[10px] text-gray-400">
                Your messages are private and secure.
              </p>

            </div>

          </section>

        </div>

      </div>

    </div>
  );
};

export default Chat;