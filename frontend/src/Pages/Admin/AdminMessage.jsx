
import React, { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE } from "../../config";

import {
  Search,
  Send,
  Headset,
  MoreVertical,
  Paperclip,
  MessageSquare,
  ArrowLeft
} from "lucide-react";

const API = `${API_BASE}/api/chat`;

const AdminMessages = () => {

  const [selectedChat, setSelectedChat] = useState(null);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");

  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [admin, setAdmin] = useState(null);

  // JWT Headers
  const getHeaders = () => ({
    Authorization: `Bearer ${admin?.token}`
  });

  // Format message time
  const formatTime = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  // Convert backend message into frontend format
  const formatMessage = (msg) => ({
    id: msg.id,
    sender:
      Number(msg.senderId) === Number(admin?.id)
        ? "admin"
        : "user",
    text: msg.message,
    time: formatTime(msg.sentAt)
  });

  // Current selected customer
  const currentChat = conversations.find(
    (chat) => chat.id === selectedChat
  );

  // Search customers
  const filteredConversations = conversations.filter((chat) =>
    chat.name?.toLowerCase().includes(search.toLowerCase())
  );

  // Get all customers
  const fetchCustomers = async () => {
    try {
      const response = await axios.get(
        `${API}/admin/customers`,
        {
          headers: getHeaders()
        }
      );

      const customers = response.data;

      setConversations((prev) =>
        customers.map((customer) => {
          const existingChat = prev.find(
            (chat) => chat.id === customer.id
          );

          return {
            id: customer.id,
            name: customer.name,
            email: customer.email,
            lastMessage: customer.lastMessage,
            time: formatTime(customer.time),
            unread: 0,
            messages: existingChat?.messages || []
          };
        })
      );

      setSelectedChat((previous) => {
        if (previous !== null) {
          return previous;
        }

        return customers.length > 0
          ? customers[0].id
          : null;
      });

      setError("");

    } catch (err) {
      console.error("Customer fetch error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load customers."
      );
    } finally {
      setLoading(false);
    }
  };

  // Get conversation between Admin and Customer
  const fetchConversation = async (customerId) => {
    try {
      const response = await axios.get(
        `${API}/conversation/${customerId}`,
        {
          headers: getHeaders()
        }
      );

      const messages = response.data.map(formatMessage);

      setConversations((prev) =>
        prev.map((chat) =>
          chat.id === customerId
            ? {
                ...chat,
                messages
              }
            : chat
        )
      );

    } catch (err) {
      console.error("Conversation fetch error:", err);
      setError("Unable to load conversation.");
    }
  };

  // Authentication
  useEffect(() => {
    const savedUser = localStorage.getItem("urbancare_user");

    if (!savedUser) {
      setError("Admin login required.");
      setLoading(false);
      return;
    }

    try {
      const userData = JSON.parse(savedUser);

      if (!userData?.id || !userData?.token) {
        setError("Invalid login session.");
        setLoading(false);
        return;
      }

      if (userData.role !== "ADMIN") {
        setError("Only admin can access this page.");
        setLoading(false);
        return;
      }

      setAdmin(userData);

    } catch (err) {
      console.error("Authentication error:", err);
      setError("Invalid user data.");
      setLoading(false);
    }
  }, []);

  // Fetch customers every 3 seconds
  useEffect(() => {
    if (!admin?.token) return;

    fetchCustomers();

    const interval = setInterval(() => {
      fetchCustomers();
    }, 3000);

    return () => clearInterval(interval);

  }, [admin]);

  // Fetch selected conversation every 3 seconds
  useEffect(() => {
    if (!admin?.token || !selectedChat) return;

    fetchConversation(selectedChat);

    const interval = setInterval(() => {
      fetchConversation(selectedChat);
    }, 3000);

    return () => clearInterval(interval);

  }, [admin, selectedChat]);

  // Send Admin Message
  const handleSend = async () => {
    if (!message.trim() || !currentChat) return;

    try {
      const messageData = {
        receiverId: currentChat.id,
        message: message.trim()
      };

      await axios.post(
        `${API}/send`,
        messageData,
        {
          headers: getHeaders()
        }
      );

      setMessage("");

      // Refresh conversation after sending
      await fetchConversation(currentChat.id);

      // Refresh customer latest message
      await fetchCustomers();

      setError("");

    } catch (err) {
      console.error("Send message error:", err);

      setError(
        err.response?.data?.message ||
        "Message could not be sent."
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7F4] p-4 pt-24 sm:p-6 lg:p-8">

      <div className="mx-auto max-w-[1500px]">

        {/* Heading */}
        <div className="mb-7">

          <p className="text-xs font-semibold tracking-[3px] text-[#789080]">
            URBANCARE / ADMIN PANEL
          </p>

          <h1 className="mt-3 text-3xl font-bold text-[#243B31]">
            Customer Messages
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage customer conversations and provide support.
          </p>

        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Dashboard */}
        <div className="grid min-h-[680px] overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-lg lg:grid-cols-[340px_minmax(0,1fr)]">

          {/* LEFT PANEL */}
          <section
            className={`flex flex-col border-r border-gray-100 ${
              selectedChat ? "hidden lg:flex" : "flex"
            }`}
          >

            <div className="border-b border-gray-100 p-6">

              <div className="flex items-center justify-between">

                <h2 className="text-xl font-bold text-[#263B31]">
                  Messages
                </h2>

                <span className="rounded-full bg-[#E5F1E7] px-3 py-1 text-xs font-semibold text-[#36704B]">
                  {conversations.length} Customers
                </span>

              </div>

              <div className="relative mt-5">

                <Search
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search customers..."
                  className="w-full rounded-xl bg-[#F4F6F3] py-3 pl-11 pr-4 text-sm outline-none focus:ring-2 focus:ring-[#A7C6AD]"
                />

              </div>

              <div className="mt-5 flex items-center gap-3">

                <span className="rounded-full bg-[#E2F2E6] px-4 py-2 text-xs font-semibold text-[#34754B]">
                  All Messages
                </span>

                <span className="text-xs text-gray-400">
                  Customer Support
                </span>

              </div>

            </div>

            {/* Customer List */}
            <div className="flex-1 overflow-y-auto">

              {loading ? (
                <p className="p-6 text-center text-sm text-gray-400">
                  Loading customers...
                </p>
              ) : filteredConversations.length > 0 ? (

                filteredConversations.map((chat) => (

                  <button
                    key={chat.id}
                    onClick={() => setSelectedChat(chat.id)}
                    className={`flex w-full items-center gap-3 border-b border-gray-100 p-5 text-left transition ${
                      selectedChat === chat.id
                        ? "border-l-4 border-l-[#438F69] bg-[#F0F6F1]"
                        : "hover:bg-gray-50"
                    }`}
                  >

                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#DCEAE0] font-bold text-[#285440]">
                      {chat.name?.charAt(0)?.toUpperCase() || "U"}
                    </div>

                    <div className="min-w-0 flex-1">

                      <div className="flex items-center justify-between gap-2">

                        <h3 className="truncate text-sm font-bold text-gray-800">
                          {chat.name}
                        </h3>

                        <span className="shrink-0 text-[10px] text-gray-400">
                          {chat.time}
                        </span>

                      </div>

                      <div className="mt-2">

                        <p className="truncate text-xs text-gray-500">
                          {chat.lastMessage}
                        </p>

                      </div>

                    </div>

                  </button>

                ))

              ) : (

                <p className="p-6 text-center text-sm text-gray-400">
                  No customers found.
                </p>

              )}

            </div>

          </section>

          {/* RIGHT CHAT PANEL */}
          <section
            className={`min-w-0 flex-col ${
              selectedChat ? "flex" : "hidden lg:flex"
            }`}
          >

            {currentChat ? (
              <>

                {/* Header */}
                <div className="flex items-center justify-between border-b border-gray-100 bg-white px-5 py-5 sm:px-7">

                  <div className="flex items-center gap-3">

                    <button
                      onClick={() => setSelectedChat(null)}
                      className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 lg:hidden"
                    >
                      <ArrowLeft size={20} />
                    </button>

                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#DCEAE0] font-bold text-[#285440]">
                      {currentChat.name?.charAt(0)?.toUpperCase() || "U"}
                    </div>

                    <div>

                      <h2 className="text-base font-bold text-[#263B31]">
                        {currentChat.name}
                      </h2>

                      <p className="mt-1 text-xs text-gray-500">
                        {currentChat.email}
                      </p>

                    </div>

                  </div>

                  <button className="rounded-lg p-2 text-gray-400 hover:bg-gray-100">
                    <MoreVertical size={21} />
                  </button>

                </div>

                {/* Messages */}
                <div className="flex flex-1 flex-col gap-7 overflow-y-auto bg-[#FBFCFA] p-5 sm:p-8">

                  <div className="mx-auto rounded-full bg-[#EFF2ED] px-4 py-2 text-[11px] text-gray-500">
                    Customer Support Conversation
                  </div>

                  {currentChat.messages.map((msg) => (

                    <div
                      key={msg.id}
                      className={`flex items-end gap-3 ${
                        msg.sender === "admin"
                          ? "justify-end"
                          : "justify-start"
                      }`}
                    >

                      {msg.sender === "user" && (

                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#DCEAE0] font-bold text-[#285440]">
                          {currentChat.name?.charAt(0)?.toUpperCase() || "U"}
                        </div>

                      )}

                      <div
                        className={`max-w-[85%] sm:max-w-[70%] ${
                          msg.sender === "admin" ? "text-right" : ""
                        }`}
                      >

                        <p className="mb-2 text-[11px] font-semibold text-gray-400">
                          {msg.sender === "admin"
                            ? "You · Admin"
                            : currentChat.name}
                        </p>

                        <div
                          className={`rounded-2xl px-5 py-3.5 text-sm leading-6 ${
                            msg.sender === "admin"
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

                      {msg.sender === "admin" && (

                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#173F37] text-white">
                          <Headset size={17} />
                        </div>

                      )}

                    </div>

                  ))}

                </div>

                {/* Reply Input */}
                <div className="border-t border-gray-100 bg-white p-4 sm:p-6">

                  <div className="flex items-center gap-2 rounded-2xl border border-gray-200 bg-[#FAFBF9] p-2">

                    <button
                      type="button"
                      className="rounded-xl p-2 text-gray-400 hover:bg-gray-100"
                    >
                      <Paperclip size={19} />
                    </button>

                    <input
                      type="text"
                      placeholder={`Reply to ${currentChat.name}...`}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleSend();
                      }}
                      className="min-w-0 flex-1 bg-transparent px-2 py-3 text-sm outline-none"
                    />

                    <button
                      onClick={handleSend}
                      disabled={!message.trim()}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#173F37] text-white transition hover:bg-[#245849] disabled:opacity-40"
                    >
                      <Send size={18} />
                    </button>

                  </div>

                  <p className="mt-3 text-center text-[10px] text-gray-400">
                    Replying as UrbanCare Admin
                  </p>

                </div>

              </>

            ) : (

              <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">

                <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-[#E8F0E9] text-[#35634A]">
                  <MessageSquare size={34} />
                </div>

                <h3 className="mt-6 text-xl font-bold text-[#263B31]">
                  Select a Conversation
                </h3>

                <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500">
                  Choose a customer from the list to view messages and reply.
                </p>

              </div>

            )}

          </section>

        </div>

      </div>

    </div>
  );
};

export default AdminMessages;
