import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  ShieldCheck,
  Star,
  Clock,
  CalendarCheck,
  Search,
  ArrowRight,
} from "lucide-react";
import mainImage from "../assets/HomePage/main-Image.png";
import Verified from "../assets/HomePage/verifiedprofessional.jpeg";
import Quality from "../assets/HomePage/Quality.jpeg";
import Ontime from "../assets/HomePage/Ontimeservice.jpeg";
import EasyBooking from "../assets/HomePage/EasyBooking.jpeg";
import { API_BASE } from "../config";

const getImageUrl = (image) => {
  if (!image) return "https://placehold.co/400x300?text=Service";
  return image.startsWith("http")
    ? image
    : `${API_BASE}${image.startsWith("/") ? "" : "/"}${image}`;
};

const trustItems = [
  { icon: ShieldCheck, label: "Verified Professionals" },
  { icon: Star, label: "Quality Service" },
  { icon: Clock, label: "On-Time Service" },
  { icon: CalendarCheck, label: "Easy Booking" },
];

const whyCards = [
  { img: Verified, title: "Verified Professionals", text: "Background checked experts" },
  { img: Quality, title: "Quality Service", text: "Rated highly by customers" },
  { img: Ontime, title: "On-Time Service", text: "Always at your convenience" },
  { img: EasyBooking, title: "Easy Booking", text: "Book in just a few taps" },
];

const steps = [
  { title: "Choose a service", text: "Pick from our popular home services." },
  { title: "Select date & time", text: "Choose a slot that suits you." },
  { title: "Add your address", text: "Tell us where to come." },
  { title: "Relax", text: "A verified pro arrives on time." },
];

const Home = () => {
  const navigate = useNavigate();

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  useEffect(() => {
    axios
      .get(`${API_BASE}/api/services/all`)
      .then((response) => {
        setServices(
          (Array.isArray(response.data) ? response.data : []).filter(
            (service) => service.status === "Active"
          )
        );
      })
      .catch((err) => {
        console.log("service fetch error:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const openService = (service) => {
    navigate("/detailing", { state: { serviceId: service.id } });
  };

  const searchResults = query.trim()
    ? services
        .filter((s) => s.name?.toLowerCase().includes(query.trim().toLowerCase()))
        .slice(0, 5)
    : [];

  return (
    <main className="bg-white text-gray-900">
      {/* ================= HERO ================= */}
      <section className="px-4 pb-6 pt-2 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-blue-50 to-white lg:min-h-[480px]">
            {/* Desktop background image */}
            <img
              src={mainImage}
              alt="Professional home service"
              className="absolute inset-0 hidden h-full w-full object-cover lg:block"
            />
            <div className="absolute inset-y-0 left-0 hidden w-[68%] bg-gradient-to-r from-white via-white/85 to-transparent lg:block" />

            {/* Content */}
            <div className="relative z-10 px-5 pb-6 pt-8 sm:px-10 lg:flex lg:min-h-[480px] lg:max-w-[58%] lg:flex-col lg:justify-center lg:px-14 lg:py-14">
              <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                Professional Home Services{" "}
                <span className="text-blue-800">at Your Doorstep</span>
              </h1>

              <p className="mt-3 max-w-md text-sm leading-6 text-gray-600 sm:text-base">
                Book trusted &amp; verified professionals for all your home
                service needs.
              </p>

              {/* Search */}
              <div className="relative mt-6 max-w-md">
                <Search
                  size={18}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search for a service..."
                  className="w-full rounded-full border border-gray-200 bg-white py-3.5 pl-11 pr-4 text-sm shadow-md outline-none transition focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
                />

                {query.trim() && (
                  <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xl">
                    {searchResults.length > 0 ? (
                      searchResults.map((service) => (
                        <button
                          key={service.id}
                          onClick={() => openService(service)}
                          className="flex w-full items-center justify-between px-4 py-3 text-left text-sm hover:bg-blue-50"
                        >
                          <span className="font-medium">{service.name}</span>
                          <span className="text-blue-800">₹{service.price}</span>
                        </button>
                      ))
                    ) : (
                      <p className="px-4 py-3 text-sm text-gray-500">
                        No service found
                      </p>
                    )}
                  </div>
                )}
              </div>

              <button
                onClick={() => navigate("/service")}
                className="group mt-5 inline-flex w-fit items-center gap-2 rounded-xl bg-blue-800 px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-900"
              >
                Explore Services
                <ArrowRight
                  size={16}
                  className="transition-transform group-hover:translate-x-1"
                />
              </button>
            </div>

            {/* Mobile / tablet image */}
            <img
              src={mainImage}
              alt="Professional home service"
              className="h-52 w-full object-cover sm:h-72 lg:hidden"
            />
          </div>
        </div>
      </section>

      {/* ================= TRUST ICONS ================= */}
      <section className="px-4 sm:px-6">
        <div className="mx-auto grid max-w-7xl grid-cols-4 gap-2 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6">
          {trustItems.map(({ icon: Icon, label }) => (
            <div key={label} className="flex flex-col items-center text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-50 text-blue-800 sm:h-14 sm:w-14">
                <Icon size={22} />
              </div>
              <p className="mt-2 text-[11px] font-medium leading-tight text-gray-700 sm:text-sm">
                {label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ================= POPULAR SERVICES ================= */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight sm:text-3xl">
              Popular Services
            </h2>
            <p className="mt-1 hidden text-sm text-gray-500 sm:block">
              Professional services for your everyday needs
            </p>
          </div>

          <button
            onClick={() => navigate("/service")}
            className="flex items-center gap-1 text-sm font-semibold text-blue-800 hover:underline"
          >
            See All <ArrowRight size={15} />
          </button>
        </div>

        {loading ? (
          <p className="py-10 text-center text-gray-500">Loading services...</p>
        ) : services.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {services.slice(0, 8).map((service) => (
              <div
                key={service.id}
                onClick={() => openService(service)}
                className="group cursor-pointer overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="h-28 overflow-hidden bg-gray-100 sm:h-40">
                  <img
                    src={getImageUrl(service.image)}
                    alt={service.name}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>

                <div className="p-3 sm:p-4">
                  <h3 className="truncate text-sm font-semibold sm:text-base">
                    {service.name}
                  </h3>
                  <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                    From{" "}
                    <span className="font-bold text-blue-800">
                      ₹{service.price}
                    </span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="py-10 text-center text-gray-500">
            No services available right now.
          </p>
        )}
      </section>

      {/* ================= WHY CHOOSE US ================= */}
      <section className="bg-blue-50/60 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mx-auto mb-8 max-w-2xl text-center">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.15em] text-blue-800">
              Why choose us
            </p>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Service You Can Trust
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              We make home services simple, reliable and stress-free.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
            {whyCards.map((card) => (
              <div
                key={card.title}
                className="group relative aspect-[4/5] overflow-hidden rounded-2xl shadow-md transition hover:-translate-y-1 hover:shadow-xl sm:aspect-[4/4.5]"
              >
                <img
                  src={card.img}
                  alt={card.title}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent p-3 pt-10 sm:p-5">
                  <h3 className="text-sm font-bold text-white sm:text-lg">
                    {card.title}
                  </h3>
                  <p className="mt-0.5 text-[11px] text-gray-200 sm:text-sm">
                    {card.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= HOW IT WORKS ================= */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        <h2 className="mb-8 text-center text-2xl font-bold tracking-tight sm:text-3xl">
          How It Works
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <div
              key={step.title}
              className="flex items-start gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-800 text-sm font-bold text-white">
                {index + 1}
              </div>
              <div>
                <h3 className="font-semibold">{step.title}</h3>
                <p className="mt-1 text-sm text-gray-500">{step.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="px-4 pb-10 sm:px-6">
        <div className="mx-auto max-w-7xl rounded-3xl bg-gradient-to-r from-blue-900 to-blue-700 px-6 py-10 text-center text-white sm:py-14">
          <h2 className="text-2xl font-extrabold sm:text-3xl">
            A Cleaner, Safer and Happier Home
            <span className="block text-blue-200">is Just a Click Away</span>
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm text-blue-100">
            Get professional home services with trusted experts. Quality
            service, every time.
          </p>
          <button
            onClick={() => navigate("/service")}
            className="mt-6 rounded-xl bg-white px-8 py-3 text-sm font-semibold text-blue-900 shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-50"
          >
            Book a Service
          </button>
        </div>
      </section>

      {/* ================= STATS ================= */}
      <section className="bg-blue-50">
        <div className="mx-auto grid max-w-5xl grid-cols-2 gap-6 px-4 py-8 text-center sm:px-6 md:grid-cols-4">
          <div>
            <p className="text-xl font-bold text-blue-900">10K+</p>
            <p className="text-sm text-gray-600">Happy Customers</p>
          </div>
          <div>
            <p className="text-xl font-bold text-blue-900">4.8/5</p>
            <p className="text-sm text-gray-600">Average Rating</p>
          </div>
          <div>
            <p className="text-xl font-bold text-blue-900">Verified</p>
            <p className="text-sm text-gray-600">Professionals</p>
          </div>
          <div>
            <p className="text-xl font-bold text-blue-900">On Time</p>
            <p className="text-sm text-gray-600">You Can Count On</p>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Home;