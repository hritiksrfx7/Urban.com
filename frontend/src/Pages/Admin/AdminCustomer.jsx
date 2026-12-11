
import React, { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE } from "../../config";

const AdminCustomer = () => {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const customersPerPage = 5;

  // Fetch all customers
 // Fetch all customers
useEffect(() => {
  const user = JSON.parse(localStorage.getItem("urbancare_user"));

  axios
    .get(`${API_BASE}/api/users/all`, {
      headers: {
        Authorization: `Bearer ${user?.token}`
      }
    })
    .then((res) => {
      setCustomers(Array.isArray(res.data) ? res.data : []);
      setLoading(false);
    })
    .catch((err) => {
      console.log("Customers fetch error:", err);
      setError("Unable to fetch customers.");
      setLoading(false);
    });
}, []);

  // Customer Statistics
  const totalCustomers = customers.length;

  const emailCustomers = customers.filter(
    (customer) => customer.email
  ).length;

  const mobileCustomers = customers.filter(
    (customer) => customer.mobile
  ).length;

  const profileCustomers = customers.filter(
    (customer) => customer.profileImage
  ).length;

  const stats = [
    {
      title: "Total Customers",
      value: totalCustomers,
      icon: "👥",
      color: "text-blue-600",
    },
    {
      title: "Email Available",
      value: emailCustomers,
      icon: "📧",
      color: "text-green-600",
    },
    {
      title: "Mobile Available",
      value: mobileCustomers,
      icon: "📱",
      color: "text-purple-600",
    },
    {
      title: "Profile Photos",
      value: profileCustomers,
      icon: "🖼️",
      color: "text-orange-600",
    },
  ];

  // Search Customers
  const filteredCustomers = customers.filter((customer) => {
    const searchValue = search.trim().toLowerCase();

    return (
      String(customer.id || "").toLowerCase().includes(searchValue) ||
      (customer.fullName || "").toLowerCase().includes(searchValue) ||
      (customer.email || "").toLowerCase().includes(searchValue) ||
      (customer.mobile || "").toLowerCase().includes(searchValue)
    );
  });

  // Pagination
  const totalPages = Math.ceil(
    filteredCustomers.length / customersPerPage
  );

  const indexOfLastCustomer = currentPage * customersPerPage;
  const indexOfFirstCustomer =
    indexOfLastCustomer - customersPerPage;

  const currentCustomers = filteredCustomers.slice(
    indexOfFirstCustomer,
    indexOfLastCustomer
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  // Profile Image URL
  const getProfileImage = (image) => {
    if (!image) return "";

    if (image.startsWith("http")) {
      return image;
    }

    return `${API_BASE}${image}`;
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">

      {/* Header */}
      <div className="mb-8 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Customers Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage and track all registered customers
          </p>
        </div>
      </div>

      {/* Statistics */}
      <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

        {stats.map((item, index) => (
          <div
            key={index}
            className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">
                {item.title}
              </p>

              <span className="text-xl">
                {item.icon}
              </span>
            </div>

            <h2 className={`mt-3 text-2xl font-bold ${item.color}`}>
              {item.value}
            </h2>
          </div>
        ))}

      </div>

      {/* Search */}
      <div className="mb-6 rounded-xl border border-gray-100 bg-white p-5 shadow-sm">

        <div className="flex flex-col justify-between gap-4 lg:flex-row">

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer ID, name, email or mobile..."
            className="w-full rounded-lg border border-gray-200 px-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-100 lg:w-96"
          />

          <button
            onClick={() => setSearch("")}
            className="rounded-lg border border-gray-200 px-4 py-2.5 text-gray-600 hover:bg-gray-50"
          >
            Clear Search
          </button>

        </div>

      </div>

      {/* Customers Table */}
      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">

        <div className="border-b border-gray-100 p-5">
          <h2 className="text-lg font-semibold text-gray-800">
            All Customers
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Registered customer records
          </p>
        </div>

        <div className="overflow-x-auto">

          <table className="w-full min-w-[850px] text-left">

            <thead className="bg-gray-50 text-sm text-gray-500">
              <tr>
                <th className="px-6 py-4 font-medium">
                  Customer ID
                </th>

                <th className="px-6 py-4 font-medium">
                  Customer
                </th>

                <th className="px-6 py-4 font-medium">
                  Email
                </th>

                <th className="px-6 py-4 font-medium">
                  Mobile
                </th>

                <th className="px-6 py-4 font-medium">
                  Action
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 text-sm">

              {loading ? (
                <tr>
                  <td
                    colSpan="5"
                    className="px-6 py-10 text-center text-gray-500"
                  >
                    Loading customers...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td
                    colSpan="5"
                    className="px-6 py-10 text-center text-red-500"
                  >
                    {error}
                  </td>
                </tr>
              ) : currentCustomers.length > 0 ? (

                currentCustomers.map((customer) => (
                  <tr
                    key={customer.id}
                    className="transition hover:bg-gray-50"
                  >

                    <td className="px-6 py-4 font-semibold text-blue-600">
                      #{customer.id}
                    </td>

                    <td className="px-6 py-4">

                      <div className="flex items-center gap-3">

                        {customer.profileImage ? (
                          <img
                            src={getProfileImage(customer.profileImage)}
                            alt={customer.fullName || "Customer"}
                            className="h-10 w-10 rounded-full object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-600">
                            {customer.fullName
                              ?.charAt(0)
                              ?.toUpperCase() || "U"}
                          </div>
                        )}

                        <p className="font-medium text-gray-800">
                          {customer.fullName || "Unknown Customer"}
                        </p>

                      </div>

                    </td>

                    <td className="px-6 py-4 text-gray-600">
                      {customer.email || "—"}
                    </td>

                    <td className="px-6 py-4 text-gray-600">
                      {customer.mobile || "—"}
                    </td>

                    <td className="px-6 py-4">

                      <button
                        onClick={() => setSelectedCustomer(customer)}
                        className="font-medium text-blue-600 hover:text-blue-800"
                      >
                        View
                      </button>

                    </td>

                  </tr>
                ))

              ) : (

                <tr>
                  <td
                    colSpan="5"
                    className="px-6 py-10 text-center text-gray-500"
                  >
                    No customers found.
                  </td>
                </tr>

              )}

            </tbody>

          </table>

        </div>

        {/* Pagination */}
        {!loading && !error && (
          <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-100 p-5 sm:flex-row">

            <p className="text-sm text-gray-500">
              Showing{" "}
              {filteredCustomers.length === 0
                ? 0
                : indexOfFirstCustomer + 1}
              {" - "}
              {Math.min(
                indexOfLastCustomer,
                filteredCustomers.length
              )}
              {" of "}
              {filteredCustomers.length} customers
            </p>

            <div className="flex gap-2">

              <button
                disabled={currentPage === 1}
                onClick={() =>
                  setCurrentPage((prev) => prev - 1)
                }
                className="rounded-lg border px-3 py-2 text-sm text-gray-500 hover:bg-gray-50 disabled:opacity-40"
              >
                Previous
              </button>

              <span className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white">
                {currentPage} / {Math.max(totalPages, 1)}
              </span>

              <button
                disabled={
                  currentPage >= totalPages || totalPages === 0
                }
                onClick={() =>
                  setCurrentPage((prev) => prev + 1)
                }
                className="rounded-lg border px-3 py-2 text-sm text-gray-500 hover:bg-gray-50 disabled:opacity-40"
              >
                Next
              </button>

            </div>

          </div>
        )}

      </div>

      {/* Customer Details Modal */}
      {selectedCustomer && (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">

            <div className="mb-6 flex items-center justify-between">

              <h2 className="text-xl font-bold text-gray-800">
                Customer Details
              </h2>

              <button
                onClick={() => setSelectedCustomer(null)}
                className="text-2xl text-gray-500 hover:text-red-500"
              >
                &times;
              </button>

            </div>

            {/* Profile */}
            <div className="mb-6 flex flex-col items-center gap-3">

              {selectedCustomer.profileImage ? (
                <img
                  src={getProfileImage(selectedCustomer.profileImage)}
                  alt={selectedCustomer.fullName || "Customer"}
                  className="h-20 w-20 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-100 text-2xl font-bold text-blue-600">
                  {selectedCustomer.fullName
                    ?.charAt(0)
                    ?.toUpperCase() || "U"}
                </div>
              )}

              <h3 className="text-lg font-bold text-gray-800">
                {selectedCustomer.fullName || "Unknown Customer"}
              </h3>

            </div>

            {/* Details */}
            <div className="space-y-4 text-sm">

              <p>
                <strong>Customer ID:</strong>{" "}
                #{selectedCustomer.id}
              </p>

              <p>
                <strong>Full Name:</strong>{" "}
                {selectedCustomer.fullName || "—"}
              </p>

              <p>
                <strong>Email:</strong>{" "}
                {selectedCustomer.email || "—"}
              </p>

              <p>
                <strong>Mobile:</strong>{" "}
                {selectedCustomer.mobile || "—"}
              </p>

            </div>

            <button
              onClick={() => setSelectedCustomer(null)}
              className="mt-6 w-full rounded-xl bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700"
            >
              Close
            </button>

          </div>

        </div>

      )}

    </div>
  );
};

export default AdminCustomer;
