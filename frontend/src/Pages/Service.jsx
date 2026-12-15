import axios from "axios";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { API_BASE } from "../config";

// Category chips (backend mein category field ho to wo use hoga, warna naam/description se match)
const CATEGORIES = [
  { label: "All", keywords: [] },
  { label: "Cleaning", keywords: ["clean"] },
  { label: "Repair", keywords: ["repair", "plumb", "electric", "appliance", "ac "] },
  { label: "Installation", keywords: ["install", "paint", "fitting"] },
];

const Service = () => {
  const navigate = useNavigate();

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");

  useEffect(() => {
    axios
      .get(`${API_BASE}/api/services/all`)
      .then((response) => {
        setServices(Array.isArray(response.data) ? response.data : []);
      })
      .catch((err) => {
        console.log("Service fetch error:", err);
        setError("Unable to load services. Please try again.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const handleBooking = (service) => {
    navigate("/detailing", {
      state: { serviceId: service.id },
    });
  };

  const getImageUrl = (image) => {
    if (!image) return "";

    return image.startsWith("http")
      ? image
      : `${API_BASE}${image.startsWith("/") ? "" : "/"}${image}`;
  };

  const filteredServices = services.filter((service) => {
    const text = `${service.name || ""} ${service.description || ""} ${
      service.category || ""
    } `.toLowerCase();

    const chip = CATEGORIES.find((c) => c.label === activeCategory);
    const matchesCategory =
      activeCategory === "All" ||
      (service.category &&
        service.category.toLowerCase() === activeCategory.toLowerCase()) ||
      chip.keywords.some((k) => text.includes(k));

    const matchesSearch = text.includes(search.trim().toLowerCase());

    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">

        {/* Heading */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 sm:text-4xl">
              All Services
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Choose the right service for your home.
            </p>
          </div>

          {/* Search */}
          <div className="relative w-full sm:max-w-xs">
            <Search
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search for a service..."
              className="w-full rounded-full border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        {/* Category chips */}
        <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.label}
              onClick={() => setActiveCategory(cat.label)}
              className={`shrink-0 rounded-full border px-5 py-2 text-sm font-medium transition ${
                activeCategory === cat.label
                  ? "border-blue-800 bg-blue-800 text-white"
                  : "border-gray-200 bg-white text-gray-700 hover:border-blue-300"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Loading */}
        {loading && (
          <div className="py-16 text-center text-gray-500">
            Loading services...
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="py-16 text-center text-red-500">{error}</div>
        )}

        {/* Empty */}
        {!loading && !error && filteredServices.length === 0 && (
          <div className="py-16 text-center">
            <h3 className="text-xl font-semibold text-gray-800">
              No Services Found
            </h3>
            <p className="mt-2 text-gray-500">
              Try a different search or category.
            </p>
          </div>
        )}

        {/* Cards */}
        {!loading && !error && filteredServices.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
            {filteredServices.map((service) => (
              <div
                key={service.id}
                onClick={() => handleBooking(service)}
                className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="h-28 overflow-hidden bg-gray-100 sm:h-44">
                  {service.image ? (
                    <img
                      src={getImageUrl(service.image)}
                      alt={service.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-gray-400">
                      No Image
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-3 sm:p-4">
                  <h3 className="truncate text-sm font-semibold text-gray-900 sm:text-base">
                    {service.name}
                  </h3>

                  <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                    From{" "}
                    <span className="font-bold text-blue-800">
                      ₹{service.price}
                    </span>
                  </p>

                  <p className="mt-2 hidden text-sm text-gray-500 line-clamp-2 sm:block">
                    {service.description ||
                      `Professional ${service.name?.toLowerCase()} service`}
                  </p>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleBooking(service);
                    }}
                    className="mt-3 w-full rounded-lg bg-blue-800 py-2 text-xs font-semibold text-white transition hover:bg-blue-900 sm:mt-auto sm:py-2.5 sm:text-sm"
                  >
                    Book Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Banner */}
      <section className="mx-4 mb-12 rounded-3xl bg-blue-50 px-6 py-10 text-center sm:mx-6 md:mx-auto md:max-w-7xl">
        <h2 className="text-xl font-bold text-gray-900 md:text-3xl">
          Need Help Choosing a Service?
        </h2>

        <p className="mt-2 text-sm text-gray-600">
          Our support team is here to help you find the right service.
        </p>

        <button
          onClick={() => navigate("/customer-support")}
          className="mt-5 rounded-xl bg-blue-800 px-7 py-3 text-sm font-semibold text-white transition hover:bg-blue-900"
        >
          Contact Support
        </button>
      </section>
    </div>
  );
};

export default Service;