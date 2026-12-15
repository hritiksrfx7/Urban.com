import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CalendarDays,
  Users,
  UserRoundCheck,
  TrendingUp,
  Clock3,
  CheckCircle2,
} from "lucide-react";
import axios from "axios";
import { API_BASE } from "../../config";

const statusStyle = {
  Upcoming: "bg-blue-100 text-blue-800",
  Confirmed: "bg-indigo-100 text-indigo-800",
  Pending: "bg-amber-100 text-amber-800",
  Completed: "bg-green-100 text-green-800",
  Cancelled: "bg-red-100 text-red-800",
};

const AdminDashboard = () => {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [users, setUsers] = useState([]);
  const [professionals, setProfessionals] = useState([]);
  const [services, setServices] = useState([]);

  // Bookings
  useEffect(() => {
    axios
      .get(`${API_BASE}/api/bookings/all`)
      .then((response) => {
        setBookings(Array.isArray(response.data) ? response.data : []);
      })
      .catch((err) => {
        console.log("Bookings fetch error:", err);
        setError("Failed to load bookings");
      })
      .finally(() => setLoading(false));
  }, []);

  // Customers (JWT required)
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const user = JSON.parse(localStorage.getItem("urbancare_user"));

        if (!user?.token) {
          console.error("JWT token not found. Please login again.");
          return;
        }

        const response = await axios.get(`${API_BASE}/api/users/all`, {
          headers: { Authorization: `Bearer ${user.token}` },
        });

        setUsers(Array.isArray(response.data) ? response.data : []);
      } catch (err) {
        console.error(
          "User fetch error:",
          err.response?.status,
          err.response?.data || err.message
        );
      }
    };

    fetchUsers();
  }, []);

  // Professionals
  useEffect(() => {
    axios
      .get(`${API_BASE}/api/professionals/all`)
      .then((response) => {
        setProfessionals(Array.isArray(response.data) ? response.data : []);
      })
      .catch((err) => console.log("Professional fetch error:", err));
  }, []);

  // Services (for the real Active Services count)
  useEffect(() => {
    axios
      .get(`${API_BASE}/api/services/all`)
      .then((response) => {
        setServices(Array.isArray(response.data) ? response.data : []);
      })
      .catch((err) => console.log("Service fetch error:", err));
  }, []);

  // Monthly booking analytics (this month, by week)
  const monthlyBookings = (() => {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();

    const weeks = [
      { day: "Wk 1", value: 0 },
      { day: "Wk 2", value: 0 },
      { day: "Wk 3", value: 0 },
      { day: "Wk 4", value: 0 },
      { day: "Wk 5", value: 0 },
    ];

    bookings.forEach((booking) => {
      if (!booking.date) return;

      const [bookingYear, bookingMonth, bookingDay] = booking.date
        .split("-")
        .map(Number);

      if (bookingYear === year && bookingMonth === month + 1) {
        const weekIndex = Math.min(Math.floor((bookingDay - 1) / 7), 4);
        weeks[weekIndex].value++;
      }
    });

    return weeks;
  })();

  const totalMonthlyBookings = monthlyBookings.reduce(
    (total, item) => total + item.value,
    0
  );

  const maxMonthlyBookings = Math.max(
    ...monthlyBookings.map((item) => item.value),
    1
  );

  const totalBookings = bookings.length;
  const totalCustomer = users.length;
  const totalProfessionals = professionals.length;

  const activeProfessionals = professionals.filter(
    (p) => String(p.status || "").toLowerCase() === "active"
  ).length;

  const pendingBookings = bookings.filter(
    (b) => String(b.status || "").toLowerCase() === "pending"
  ).length;

  const activeServices = services.filter(
    (s) => String(s.status || "").toLowerCase() === "active"
  ).length;

  const stats = [
    {
      title: "Total Bookings",
      value: totalBookings,
      icon: CalendarDays,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Pending Bookings",
      value: pendingBookings,
      icon: Clock3,
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "Total Customers",
      value: totalCustomer,
      icon: Users,
      color: "bg-purple-50 text-purple-600",
    },
    {
      title: "Active Services",
      value: activeServices,
      icon: CheckCircle2,
      color: "bg-green-50 text-green-600",
    },
  ];

  const recentBookings = [...bookings]
    .sort(
      (a, b) =>
        Number(String(b.bookingId || "").replace("UC", "") || b.id) -
        Number(String(a.bookingId || "").replace("UC", "") || a.id)
    )
    .slice(0, 5);

  return (
    <div className="text-[#193c32]">
      {/* Heading */}
      <header className="mb-5">
        <h1 className="text-xl font-bold md:text-2xl">Dashboard</h1>
        <p className="mt-1 text-xs text-gray-500 sm:text-sm">
          Welcome back! Here's your business overview.
        </p>
      </header>

      {/* Stats cards */}
      <section className="mb-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-xl border border-gray-100 bg-white p-3.5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md md:p-4"
            >
              <div className={`w-fit rounded-lg p-2 ${stat.color}`}>
                <Icon size={18} />
              </div>

              <p className="mt-3 text-xs font-medium text-gray-500">
                {stat.title}
              </p>

              <h3 className="mt-1 text-2xl font-bold">{stat.value}</h3>
            </div>
          );
        })}
      </section>

      {/* Monthly booking graph */}
      <section className="mb-5 rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold">Booking Analytics</h3>
            <p className="mt-1 text-[11px] text-gray-500">
              Bookings this month, week by week
            </p>
          </div>

          <div className="text-right">
            <h4 className="text-xl font-bold">{totalMonthlyBookings}</h4>
            <p className="text-[11px] text-gray-500">This month</p>
          </div>
        </div>

        <div className="mt-4 flex h-32 items-end justify-around gap-2 border-b border-l border-gray-100 px-2">
          {monthlyBookings.map((item) => (
            <div
              key={item.day}
              className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1"
            >
              <span className="text-[10px] font-medium text-gray-500">
                {item.value}
              </span>

              <div
                className="w-full max-w-12 rounded-t-md bg-[#315547] transition-colors hover:bg-[#c6a86b]"
                style={{
                  height: `${(item.value / maxMonthlyBookings) * 65}%`,
                  minHeight: item.value > 0 ? "4px" : "0px",
                }}
              />

              <span className="pb-1 text-[10px] text-gray-500">{item.day}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Recent bookings */}
      <section className="mb-5 overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="flex items-center justify-between gap-3 p-4">
          <div>
            <h3 className="text-base font-bold">Recent Bookings</h3>
            <p className="mt-1 text-[11px] text-gray-500">
              Latest customer requests
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/admin/admin-bookings")}
            className="shrink-0 rounded-lg border border-gray-200 px-3 py-1.5 text-[11px] font-semibold transition hover:bg-[#f5f4ef]"
          >
            View All →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-xs">
            <thead className="bg-[#f5f4ef] text-gray-500">
              <tr>
                {["Booking ID", "Customer", "Service", "Date", "Price", "Status"].map(
                  (heading) => (
                    <th
                      key={heading}
                      className="whitespace-nowrap px-3 py-2.5 font-semibold"
                    >
                      {heading}
                    </th>
                  )
                )}
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-3 py-6 text-center">
                    Loading bookings...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="6" className="px-3 py-6 text-center text-red-500">
                    {error}
                  </td>
                </tr>
              ) : recentBookings.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-3 py-6 text-center">
                    No bookings found.
                  </td>
                </tr>
              ) : (
                recentBookings.map((booking) => (
                  <tr key={booking.id} className="border-t border-gray-50">
                    <td className="px-3 py-2.5">
                      {booking.bookingId || booking.id}
                    </td>
                    <td className="px-3 py-2.5">
                      {users.find((u) => Number(u.id) === Number(booking.userId))
                        ?.fullName || "—"}
                    </td>
                    <td className="px-3 py-2.5">{booking.service || "—"}</td>
                    <td className="whitespace-nowrap px-3 py-2.5">
                      {booking.date || "—"}
                    </td>
                    <td className="px-3 py-2.5">
                      {booking.price != null ? `₹${booking.price}` : "—"}
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`inline-block rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                          statusStyle[booking.status] ||
                          "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {booking.status || "Unknown"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Customers and professionals */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex items-center justify-between rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-purple-50 p-2.5 text-purple-600">
              <Users size={19} />
            </div>
            <div>
              <h3 className="text-sm font-bold">Customers</h3>
              <p className="mt-1 text-[11px] text-gray-500">Total registered</p>
            </div>
          </div>

          <p className="text-xl font-bold">{totalCustomer}</p>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-50 p-2.5 text-green-600">
              <UserRoundCheck size={19} />
            </div>
            <div>
              <h3 className="text-sm font-bold">Professionals</h3>
              <p className="mt-1 text-[11px] text-gray-500">
                {activeProfessionals} active
              </p>
            </div>
          </div>

          <p className="text-xl font-bold">{totalProfessionals}</p>
        </div>
      </section>
    </div>
  );
};

export default AdminDashboard;