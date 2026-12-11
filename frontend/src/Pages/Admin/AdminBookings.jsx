
import React, { useEffect, useState } from "react";
import {
  Search,
  Bell,
  CalendarDays,
  Clock3,
  CheckCircle2,
  XCircle,
  Plus,
  Eye,
  Pencil,
  Trash2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import axios from "axios";
import { API_BASE } from "../../config";





const AdminBookings = () => {
const[bookings, setBookings]= useState([]);
const[users, setUsers] = useState([]);
const[searchTeam, setSearchTeam] = useState("");
const [selectedService, setSelectedService] = useState("All");
const [selectedStatus, setSelectedStatus] = useState("All");
const [currentPage, setCurrentPage] = useState(1);
const [selectedBooking, setSelectedBooking] = useState(null);
const[editBooking,setEditBooking] = useState(null);
const[isUpdating,setIsUpdating] = useState(false);
const[selectedDate,setSelectedDate] = useState("");
const bookingsPerPage = 5;
const [showAddBooking, setShowAddBooking] = useState(false);

const [newBooking, setNewBooking] = useState({
  userId: "",
  service: "",
  description: "",
  image: "",
  date: "",
  time: "",
  price: "",
  status: "Pending",
});

useEffect(() => {
  setCurrentPage(1);

  const user = JSON.parse(localStorage.getItem("urbancare_user"));

  const config = {
    headers: {
      Authorization: `Bearer ${user?.token}`
    }
  };

  axios.get(`${API_BASE}/api/bookings/all`, config)
    .then((res) => {
      setBookings(res.data);
    })
    .catch((err) => console.log("Booking error:", err));

  axios.get(`${API_BASE}/api/users/all`, config)
    .then((res) => {
      setUsers(res.data);
    })
    .catch((err) => console.log("Users error:", err));

}, [searchTeam, selectedService, selectedDate, selectedStatus]);
const totalBookings = bookings.length;


const pendingBookings = bookings.filter(
  (booking) => booking.status?.toLowerCase() === "pending"
).length;

const completedBookings = bookings.filter(
  (booking) => booking.status?.toLowerCase() === "completed"
).length;

const cancelledBookings = bookings.filter(
  (booking) => booking.status?.toLowerCase() === "cancelled"
).length;
const stats = [
  {
    title: "Total Bookings",
    value: totalBookings,
    change: "+12%",
    icon: CalendarDays,
    color: "bg-green-100 text-green-700",
  },
  {
    title: "Pending Bookings",
    value: pendingBookings,
    change: "+8%",
    icon: Clock3,
    color: "bg-amber-100 text-amber-700",
  },
  {
    title: "Completed",
    value: completedBookings,
    change: "+14%",
    icon: CheckCircle2,
    color: "bg-green-100 text-green-700",
  },
  {
    title: "Cancelled",
    value:cancelledBookings,
    change: "+2%",
    icon: XCircle,
    color: "bg-red-100 text-red-600",
  },
];
const handleAddBooking = async (e) => {
  e.preventDefault();

  try {
    const bookingData = {
      ...newBooking,
      userId: Number(newBooking.userId),
      price: Number(newBooking.price),
    };

    const res = await axios.post(
      `${API_BASE}/api/bookings`,
      bookingData
    );

    setBookings((prev) => [res.data, ...prev]);

    setShowAddBooking(false);

    setNewBooking({
      userId: "",
      service: "",
      description: "",
      image: "",
      date: "",
      time: "",
      price: "",
      status: "Pending",
    });

    alert("Booking added successfully!");
  } catch (error) {
    console.log("Add Booking Error:", error);
    alert("Booking add failed!");
  }
};
const handleUpdateBooking = async (e) => {
  e.preventDefault();

  try {
    const res = await axios.put(
  `${API_BASE}/api/bookings/${editBooking.id}`,
  editBooking
);

// Backend response available ho to use karo,
// warna editBooking se local state update karo.
const updatedBooking =
  res.data && typeof res.data === "object"
    ? res.data
    : editBooking;

setBookings((prev) =>
  prev.map((booking) =>
    booking.id === editBooking.id ? updatedBooking : booking
  )
);

setEditBooking(null);
alert("Booking updated successfully!");
  } catch (error) {
    console.log("Update error:", error);
    alert("Booking update failed!");
  } finally {
    setIsUpdating(false);
  }
};
const handleDeleteBooking = async (bookingId) => {
  const confirmDelete = window.confirm(
    "Are you sure you want to delete this booking?"
  );

  if (!confirmDelete) return;

  try {
    await axios.delete(
      `${API_BASE}/api/bookings/${bookingId}`
    );

    setBookings((prev) =>
      prev.filter((booking) => booking.id !== bookingId)
    );

    setSelectedBooking(null);
    setCurrentPage(1);

    alert("Booking deleted successfully");
  } catch (err) {
    console.log("Delete error:", err);
    alert("Booking delete failed!");
  }
};
const filteredBookings = bookings.filter((bookings)=>{
  const customer = users.find(
  (user) => Number(user.id) === Number(bookings.userId)
);
  const search = searchTeam.toLowerCase();
  const matchesSearch = 
    String(bookings.id).toLowerCase().includes(search) ||
    (customer?.fullName || "" ).toLowerCase().includes(search) ||
    (bookings.service || "").toLowerCase().includes(search);
    
    const matchesService =  
    selectedService === "All" || bookings.service === selectedService;
    const matchesStatus =
    selectedStatus === "All" || 
    bookings.status || "" === selectedStatus.toLowerCase();
    const matchesDate = 
    selectedDate === "" || bookings.date === selectedDate;



    return matchesSearch && matchesService && matchesStatus && matchesDate;
});

const totalPages = Math.ceil(filteredBookings.length / bookingsPerPage);
const indexOfLastBooking = currentPage * bookingsPerPage;
const indexOfFirstBooking= indexOfLastBooking - bookingsPerPage;
const currentBookings = filteredBookings.slice(indexOfFirstBooking,indexOfLastBooking);
useEffect(() => {
  setCurrentPage(1);
}, [searchTeam, selectedService, selectedStatus]);
  return (
    <div className="min-h-screen bg-[#f5f4ef] text-[#193c32]">

      {/* Top Header */}
      <header className="mb-7 flex items-center justify-between gap-4 border-b border-gray-200 bg-white px-5 py-4">
        <div className="flex w-full max-w-md items-center gap-3 rounded-xl border border-gray-200 px-4 py-2.5">
          <Search size={19} className="text-gray-500" />
          <input
            type="text"
            value={searchTeam}
            onChange={(e)=>setSearchTeam(e.target.value)}
            placeholder="Search bookings, customers..."
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>

        <div className="flex items-center gap-5">
          <button className="relative">
            <Bell size={21} />
            <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-red-500" />
          </button>

          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#c6a86b] font-bold">
            A
          </div>
        </div>
      </header>

      <div className="px-5 pb-8">

        {/* Page Heading */}
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold md:text-3xl">
              Bookings Management
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              View, track and manage all customer bookings.
            </p>
          </div>

          <button
              onClick={() => setShowAddBooking(true)}
              className="flex items-center gap-2 rounded-xl bg-[#193c32] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#285344]"
            >
              <Plus size={19} />
              Add Booking
            </button>
        </div>

        {/* Statistics Cards */}
        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className={`rounded-full p-3 ${stat.color}`}>
                    <Icon size={23} />
                  </div>

                  <span className="rounded-lg bg-green-50 px-2 py-1 text-xs font-semibold text-green-700">
                    ↑ {stat.change}
                  </span>
                </div>

                <p className="mt-4 text-sm text-gray-500">
                  {stat.title}
                </p>

                <h2 className="mt-1 text-3xl font-bold text-[#193c32]">
                  {stat.value}
                </h2>
              </div>
            );
          })}
        </div>

        {/* Filters */}
        <div className="mb-5 grid grid-cols-1 gap-3 rounded-2xl bg-white p-4 shadow-sm md:grid-cols-2 xl:grid-cols-5">

          <div className="flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-3 xl:col-span-2">
            <Search size={18} className="text-gray-500" />
            <input
            value={searchTeam}
        onChange={(e) => setSearchTeam(e.target.value)}
              type="text"
              placeholder="Search by booking ID, customer or service..."
              className="w-full text-sm outline-none"
            />
          </div>

          <select
  value={selectedService}
  onChange={(e) => setSelectedService(e.target.value)}
  className="rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none"
>
  <option value="All">All Services</option>

  {[...new Set(bookings.map((booking) => booking.service))]
    .filter(Boolean)
    .map((service) => (
      <option key={service} value={service}>
        {service}
      </option>
    ))}
</select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none"
>
  <option value="All">All Status</option>
  <option value="Pending">Pending</option>
  <option value="Completed">Completed</option>
  <option value="Cancelled">Cancelled</option>
</select>

          <div className="flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-3">
  <CalendarDays size={18} className="text-gray-500" />

              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full text-sm text-gray-600 outline-none"
              />

                {selectedDate && (
                  <button
                    type="button"
                    onClick={() => setSelectedDate("")}
                    className="text-xs font-semibold text-red-500"
                  >
                    Clear
                  </button>
                )}
</div>
        </div>

        {/* Bookings Table */}
        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

          <div className="overflow-x-auto">
            <table className="w-full min-w-250 text-left">
              <thead className="bg-[#e8efeb] text-sm text-[#193c32]">
                
                <tr>
                  
                  {[
                    "Booking ID",
                    "Customer",
                    "Service",
                    "Date & Time",
                    "Amount",
                    "Status",
                    "Actions",
                  ].map((heading) => (
                    <th key={heading} className="px-5 py-4 font-bold">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {currentBookings.map((booking) => (
                  <tr
                    key={booking.id}
                    className="border-b border-gray-100 transition hover:bg-[#fafbf9]"
                  >
                    <td className="px-5 py-5 text-sm font-semibold">
                      #{booking.id}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#d9eeee] font-bold text-[#193c32]">
                          {users.find(
                                (user) => Number(user.id) === Number(booking.userId)
                              )?.fullName?.charAt(0) || "U"}
                        </div>

                        <div>
                          <p className="text-sm font-semibold">
                           {users.find(
                                    (user) => Number(user.id) === Number(booking.userId)
                                  )?.fullName || "Unknown Customer"}
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            {users.find(
                                    (user) => Number(user.id) === Number(booking.userId)
                                  )?.mobile || "—"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm font-medium">
                      {booking.service}
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm">{booking.date}</p>
                      <p className="mt-1 text-xs text-gray-500">
                        {booking.time}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm font-bold">
                      ₹{booking.price}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-2 text-xs font-semibold ${
                          booking.status === "Completed"
                            ? "bg-green-100 text-green-700"
                            : booking.status === "Pending"
                            ? "bg-amber-100 text-amber-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {booking.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                       <button
                              onClick={() => setSelectedBooking(booking)}
                              className="text-[#193c32] hover:text-blue-600"
                              title="View Booking"
                            >
                              <Eye size={19} />
                            </button>
                        <button
                          onClick={() => setEditBooking({ ...booking })}
                          className="text-[#193c32] hover:text-amber-600"
                          title="Edit Booking"
                        >
                          <Pencil size={18} />
                        </button>
                        <button className="text-red-500 hover:text-red-700"
                        onClick={()=>handleDeleteBooking(booking.id)}
                        title="Delete Booking"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
            {selectedBooking && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

                <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">

                  <div className="mb-5 flex items-center justify-between">
                    <h2 className="text-xl font-bold text-[#193c32]">
                      Booking Details
                    </h2>

                    <button
                      onClick={() => setSelectedBooking(null)}
                      className="text-2xl text-gray-500 hover:text-red-500"
                    >
                      &times;
                    </button>
                  </div>

                  <div className="space-y-4 text-sm">

                    <p>
                      <strong>Booking ID:</strong> #{selectedBooking.id}
                    </p>

                    <p>
                      <strong>Customer:</strong>{" "}
                      {users.find(
                        (user) => Number(user.id) === Number(selectedBooking.userId)
                      )?.fullName || "Unknown Customer"}
                    </p>

                    <p>
                      <strong>Mobile:</strong>{" "}
                      {users.find(
                        (user) => Number(user.id) === Number(selectedBooking.userId)
                      )?.mobile || "—"}
                    </p>

                    <p>
                      <strong>Service:</strong> {selectedBooking.service}
                    </p>

                    <p>
                      <strong>Date:</strong> {selectedBooking.date}
                    </p>

                    <p>
                      <strong>Time:</strong> {selectedBooking.time}
                    </p>

                    <p>
                      <strong>Amount:</strong> ₹{selectedBooking.price}
                    </p>

                    <p>
                      <strong>Status:</strong> {selectedBooking.status}
                    </p>

                    <p>
                      <strong>Description:</strong>{" "}
                      {selectedBooking.description || "No description available"}
                    </p>

                  </div>

                  <button
                    onClick={() => setSelectedBooking(null)}
                    className="mt-6 w-full rounded-xl bg-[#193c32] py-3 font-semibold text-white hover:bg-[#285344]"
                  >
                    Close
                  </button>

                </div>
              </div>
            )}
           {editBooking && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
    <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">

      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xl font-bold text-[#193c32]">
          Edit Booking
        </h2>

        <button
          type="button"
          onClick={() => setEditBooking(null)}
          className="text-2xl text-gray-500 hover:text-red-500"
        >
          &times;
        </button>
      </div>

      <form onSubmit={handleUpdateBooking} className="space-y-4">

        <div>
          <label className="mb-1 block text-sm font-semibold">Service</label>
          <input
            type="text"
            value={editBooking.service || ""}
            onChange={(e) =>
              setEditBooking({ ...editBooking, service: e.target.value })
            }
            className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-semibold">Date</label>
          <input
            type="date"
            value={editBooking.date || ""}
            onChange={(e) =>
              setEditBooking({ ...editBooking, date: e.target.value })
            }
            className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-semibold">Time</label>
          <input
            type="text"
            value={editBooking.time || ""}
            onChange={(e) =>
              setEditBooking({ ...editBooking, time: e.target.value })
            }
            className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-semibold">Price</label>
          <input
            type="number"
            value={editBooking.price ?? ""}
            onChange={(e) =>
              setEditBooking({ ...editBooking, price: e.target.value })
            }
            className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-semibold">Description</label>
          <textarea
            value={editBooking.description || ""}
            onChange={(e) =>
              setEditBooking({ ...editBooking, description: e.target.value })
            }
            rows="3"
            className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-semibold">Status</label>
          <select
            value={editBooking.status || ""}
            onChange={(e) =>
              setEditBooking({ ...editBooking, status: e.target.value })
            }
            className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none"
          >
            <option value="Pending">Pending</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        <div className="flex gap-3 pt-3">
          <button
            type="button"
            onClick={() => setEditBooking(null)}
            className="w-full rounded-xl border border-gray-300 py-3 font-semibold"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={isUpdating}
            className="w-full rounded-xl bg-[#193c32] py-3 font-semibold text-white hover:bg-[#285344] disabled:opacity-50"
          >
            {isUpdating ? "Updating..." : "Save Changes"}
          </button>
        </div>

      </form>
    </div>
  </div>
)}

{showAddBooking && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
    <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">

      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xl font-bold text-[#193c32]">
          Add New Booking
        </h2>

        <button
          onClick={() => setShowAddBooking(false)}
          className="text-2xl text-gray-500"
        >
          &times;
        </button>
      </div>

      <form onSubmit={handleAddBooking} className="space-y-4">

        <select
          required
          value={newBooking.userId}
          onChange={(e) =>
            setNewBooking({ ...newBooking, userId: e.target.value })
          }
          className="w-full rounded-xl border border-gray-300 px-4 py-3"
        >
          <option value="">Select Customer</option>
          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.fullName}
            </option>
          ))}
        </select>

        <input
          required
          type="text"
          placeholder="Service Name"
          value={newBooking.service}
          onChange={(e) =>
            setNewBooking({ ...newBooking, service: e.target.value })
          }
          className="w-full rounded-xl border border-gray-300 px-4 py-3"
        />

        <input
          required
          type="date"
          value={newBooking.date}
          onChange={(e) =>
            setNewBooking({ ...newBooking, date: e.target.value })
          }
          className="w-full rounded-xl border border-gray-300 px-4 py-3"
        />

        <input
          required
          type="time"
          value={newBooking.time}
          onChange={(e) =>
            setNewBooking({ ...newBooking, time: e.target.value })
          }
          className="w-full rounded-xl border border-gray-300 px-4 py-3"
        />

        <input
          required
          type="number"
          placeholder="Price"
          value={newBooking.price}
          onChange={(e) =>
            setNewBooking({ ...newBooking, price: e.target.value })
          }
          className="w-full rounded-xl border border-gray-300 px-4 py-3"
        />

        <textarea
          placeholder="Description"
          value={newBooking.description}
          onChange={(e) =>
            setNewBooking({ ...newBooking, description: e.target.value })
          }
          className="w-full rounded-xl border border-gray-300 px-4 py-3"
        />

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setShowAddBooking(false)}
            className="w-full rounded-xl border border-gray-300 py-3 font-semibold"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="w-full rounded-xl bg-[#193c32] py-3 font-semibold text-white"
          >
            Add Booking
          </button>
        </div>

      </form>
    </div>
  </div>
)}
        {/* Pagination */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">

  <p className="text-sm text-gray-600">
    Showing {filteredBookings.length === 0 ? 0 : indexOfFirstBooking + 1}
    {" - "}
    {Math.min(indexOfLastBooking, filteredBookings.length)}
    {" of "}
    {filteredBookings.length} bookings
  </p>

  <div className="flex items-center gap-2">

    <button
      disabled={currentPage === 1}
      onClick={() => setCurrentPage(currentPage - 1)}
      className="rounded-lg border border-gray-200 bg-white p-2 disabled:opacity-40"
    >
      <ChevronLeft size={19} />
    </button>

    <span className="rounded-lg bg-[#193c32] px-4 py-2 text-sm font-semibold text-white">
      {currentPage} / {Math.max(totalPages, 1)}
    </span>

    <button
      disabled={currentPage >= totalPages || totalPages === 0}
      onClick={() => setCurrentPage(currentPage + 1)}
      className="rounded-lg border border-gray-200 bg-white p-2 disabled:opacity-40"
    >
      <ChevronRight size={19} />
    </button>

  </div>
</div>

      </div>
    </div>
  );
};

export default AdminBookings;
