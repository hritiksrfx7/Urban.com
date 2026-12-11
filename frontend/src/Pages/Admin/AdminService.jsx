
import React, { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE } from "../../config";
import {
  Search,
  Bell,
  Plus,
  Eye,
  Pencil,
  Trash2,
  SlidersHorizontal,
  ChevronDown,
  Clock,
  X,
  Upload,
  BriefcaseBusiness,
  Tag,
  FileText,
  IndianRupee,
  ImagePlus,
  Activity,
  Loader2,
} from "lucide-react";

const AdminServices = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState(null);
  const [viewingService, setViewingService] = useState(null);
  const [deletingServiceId, setDeletingServiceId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState("");
  const [featureInput, setFeatureInput] = useState("");

  const [newService, setNewService] = useState({
    name: "",
    description: "",
    price: "",
    duration: "",
    status: "Active",
    features: [],
    image: null,
  });

  const user = JSON.parse(
    localStorage.getItem("urbancare_user") || "null"
  );

  const headers = {
    Authorization: `Bearer ${user?.token}`,
  };

  // Fetch Services
  const fetchServices = async () => {
    try {
      const response = await axios.get(
        `${API_BASE}/api/services/all`
      );

      setServices(response.data);
    } catch (error) {
      console.log("Fetch services error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  // Input Handler
  const handleChange = (e) => {
    const { name, value } = e.target;

    setNewService((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Add Feature
  const handleAddFeature = () => {
    if (!featureInput.trim()) return;

    setNewService((prev) => ({
      ...prev,
      features: [...prev.features, featureInput.trim()],
    }));

    setFeatureInput("");
  };

  // Remove Feature
  const handleRemoveFeature = (index) => {
    setNewService((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index),
    }));
  };

  // Image Preview
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must be less than 5 MB.");
      return;
    }

    if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);

    setNewService((prev) => ({
      ...prev,
      image: file,
    }));

    setPreview(URL.createObjectURL(file));
  };

  // Reset Form
  const resetForm = () => {
    setNewService({
      name: "",
      description: "",
      price: "",
      duration: "",
      status: "Active",
      features: [],
      image: null,
    });

    setFeatureInput("");
    if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    setPreview("");
    setEditingServiceId(null);
    setShowForm(false);
  };

  // Open existing service in edit mode
  const handleEditService = (service) => {
    if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);

    setEditingServiceId(service.id);
    setNewService({
      name: service.name || "",
      description: service.description || "",
      price: service.price ?? "",
      duration: service.duration || "",
      status: service.status || "Active",
      features: Array.isArray(service.features) ? service.features : [],
      image: null,
    });

    const currentImage = service.image
      ? service.image.startsWith("http")
        ? service.image
        : `${API_BASE}${service.image.startsWith("/") ? "" : "/"}${service.image}`
      : "";

    setPreview(currentImage);
    setFeatureInput("");
    setShowForm(true);
  };

  // Add or update service
  const handleSaveService = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      // Keep the old image when editing and no new image is selected
      const existingService = services.find(
        (service) => service.id === editingServiceId
      );
      let imageUrl = existingService?.image || "";

      // Upload newly selected image
      if (newService.image) {
        const formData = new FormData();
        formData.append("image", newService.image);

        const uploadResponse = await axios.post(
          `${API_BASE}/api/services/upload-image`,
          formData,
          { headers }
        );

        imageUrl = uploadResponse.data.imageUrl;
      }

      const serviceData = {
        name: newService.name.trim(),
        description: newService.description.trim(),
        price: Number(newService.price),
        duration: newService.duration.trim(),
        status: newService.status,
        features: newService.features,
        image: imageUrl,
      };

      if (editingServiceId !== null) {
        const response = await axios.put(
          `${API_BASE}/api/services/${editingServiceId}`,
          serviceData,
          { headers }
        );

        const updatedService = response.data || {
          ...existingService,
          ...serviceData,
          id: editingServiceId,
        };

        setServices((prev) =>
          prev.map((service) =>
            service.id === editingServiceId ? updatedService : service
          )
        );

        alert("Service updated successfully!");
      } else {
        const response = await axios.post(
          `${API_BASE}/api/services`,
          serviceData,
          { headers }
        );

        setServices((prev) => [...prev, response.data]);
        alert("Service added successfully!");
      }

      resetForm();
    } catch (error) {
      console.error("Save service error:", error);
      console.error("Status:", error.response?.status);
      console.error("Response:", error.response?.data);

      alert(
        error.response?.data?.message ||
          (editingServiceId !== null
            ? "Unable to update service. Check that PUT /api/services/{id} exists in the backend."
            : "Unable to add service. Please try again.")
      );
    } finally {
      setSaving(false);
    }
  };

  const activeServices = services.filter(
    (service) => service.status === "Active"
  ).length;

  const inactiveServices = services.filter(
    (service) => service.status === "Inactive"
  ).length;

  // View service details
  const handleViewService = (service) => {
    setViewingService(service);
  };

  // Delete service
  const handleDeleteService = async (service) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${service.name}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setDeletingServiceId(service.id);
      await axios.delete(`${API_BASE}/api/services/${service.id}`, { headers });
      setServices((prev) => prev.filter((item) => item.id !== service.id));
      alert("Service deleted successfully!");
    } catch (error) {
      console.error("Delete service error:", error);
      console.error("Status:", error.response?.status);
      console.error("Response:", error.response?.data);
      alert(
        error.response?.data?.message ||
          "Unable to delete service. Check that DELETE /api/services/{id} exists in the backend."
      );
    } finally {
      setDeletingServiceId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f4ef] p-6">

      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-[#193c32]">
            Services Management
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            Manage and monitor all your services
          </p>
        </div>

        <div className="flex items-center gap-4">
          <button className="relative p-3 bg-white rounded-xl shadow-sm text-[#193c32]">
            <Bell size={20} />
            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full" />
          </button>

          <div className="flex items-center gap-3 bg-white p-2 rounded-xl">
            <div className="w-9 h-9 rounded-full bg-[#193c32] text-white flex items-center justify-center font-semibold">
              A
            </div>

            <div>
              <p className="text-sm font-semibold text-[#193c32]">
                Admin
              </p>

              <p className="text-xs text-gray-400">
                Administrator
              </p>
            </div>

            <ChevronDown size={16} className="text-gray-500" />
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">

        <div className="bg-white p-5 rounded-2xl shadow-sm">
          <p className="text-sm text-gray-500">Total Services</p>

          <h2 className="text-3xl font-bold text-[#193c32] mt-3">
            {services.length}
          </h2>

          <p className="text-xs text-gray-400 mt-2">
            All listed services
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm">
          <p className="text-sm text-gray-500">Active Services</p>

          <h2 className="text-3xl font-bold text-green-600 mt-3">
            {activeServices}
          </h2>

          <p className="text-xs text-gray-400 mt-2">
            Currently available
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm">
          <p className="text-sm text-gray-500">Inactive Services</p>

          <h2 className="text-3xl font-bold text-red-500 mt-3">
            {inactiveServices}
          </h2>

          <p className="text-xs text-gray-400 mt-2">
            Currently unavailable
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm">
          <p className="text-sm text-gray-500">Total Bookings</p>

          <h2 className="text-3xl font-bold text-[#c6a86b] mt-3">
            --
          </h2>

          <p className="text-xs text-gray-400 mt-2">
            Booking data not connected
          </p>
        </div>
      </div>

      {/* Services Table */}
      <div className="bg-white rounded-2xl shadow-sm p-6">

        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-lg font-bold text-[#193c32]">
              All Services
            </h2>

            <p className="text-sm text-gray-400 mt-1">
              View and manage your available services
            </p>
          </div>

          <button
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
            className="flex items-center gap-2 bg-[#193c32] text-white px-5 py-3 rounded-xl text-sm font-medium hover:bg-[#285647] transition"
          >
            <Plus size={18} />
            Add New Service
          </button>
        </div>

        {/* Search */}
        <div className="flex gap-3 mb-6">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              placeholder="Search services..."
              className="w-full pl-11 pr-4 py-3 bg-[#f8f8f6] border border-gray-200 rounded-xl outline-none text-sm"
            />
          </div>

          <button className="flex items-center gap-3 px-5 py-3 bg-[#f8f8f6] border border-gray-200 rounded-xl text-sm text-gray-600">
            <SlidersHorizontal size={16} />
            All Status
            <ChevronDown size={16} />
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left">
            <thead>
              <tr className="border-b border-gray-100 text-xs uppercase text-gray-400">
                <th className="py-4 px-3">Service</th>
                <th className="py-4 px-3">Price</th>
                <th className="py-4 px-3">Duration</th>
                <th className="py-4 px-3">Status</th>
                <th className="py-4 px-3 text-center">Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="py-10 text-center text-gray-500">
                    Loading services...
                  </td>
                </tr>
              ) : services.length > 0 ? (
                services.map((service) => (
                  <tr
                    key={service.id}
                    className="border-b border-gray-50 hover:bg-[#fafaf7]"
                  >
                    <td className="py-4 px-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={
                            service.image
                              ? service.image.startsWith("http")
                                ? service.image
                                : `${API_BASE}${service.image.startsWith("/") ? "" : "/"}${service.image}`
                              : "https://placehold.co/100x100?text=Service"
                          }
                          alt={service.name}
                          className="w-12 h-12 rounded-xl object-cover"
                        />

                        <div>
                          <p className="font-semibold text-sm text-[#193c32]">
                            {service.name}
                          </p>

                          <p className="text-xs text-gray-400 mt-1">
                            {service.description}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-3 font-semibold text-sm text-[#193c32]">
                      ₹{service.price}
                    </td>

                    <td className="py-4 px-3">
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Clock size={15} />
                        {service.duration}
                      </div>
                    </td>

                    <td className="py-4 px-3">
                      <span
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                          service.status === "Active"
                            ? "bg-green-50 text-green-600"
                            : "bg-red-50 text-red-500"
                        }`}
                      >
                        {service.status}
                      </span>
                    </td>

                    <td className="py-4 px-3">
                      <div className="flex justify-center items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleViewService(service)}
                          className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition"
                          title="View service"
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleEditService(service)}
                          className="p-2 rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-100"
                          title="Edit service"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteService(service)}
                          disabled={deletingServiceId === service.id}
                          className="p-2 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition disabled:opacity-50"
                          title="Delete service"
                        >
                          {deletingServiceId === service.id ? (
                            <Loader2 size={16} className="animate-spin" />
                          ) : (
                            <Trash2 size={16} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="py-10 text-center text-gray-500">
                    No services found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex justify-between items-center mt-5 text-sm text-gray-400">
          <p>Showing {services.length} services</p>
          <p>Page 1 of 1</p>
        </div>
      </div>

      {/* View Service Details Modal */}
      {viewingService && (
        <div className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-5 bg-[#193c32] text-white">
              <div>
                <h2 className="text-xl font-bold">Service Details</h2>
                <p className="text-sm text-green-100 mt-1">Complete service information</p>
              </div>
              <button
                type="button"
                onClick={() => setViewingService(null)}
                className="p-2 rounded-full hover:bg-white/10"
                title="Close"
              >
                <X size={22} />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              <img
                src={viewingService.image
                  ? (viewingService.image.startsWith("http")
                    ? viewingService.image
                    : `${API_BASE}${viewingService.image.startsWith("/") ? "" : "/"}${viewingService.image}`)
                  : "https://placehold.co/600x300?text=Service"}
                alt={viewingService.name}
                className="w-full h-56 object-cover rounded-2xl bg-gray-100"
              />

              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-xl font-bold text-[#193c32]">{viewingService.name}</h3>
                  <p className="text-sm text-gray-500 mt-1">{viewingService.description || "No description available."}</p>
                </div>
                <span className={`shrink-0 px-3 py-1 rounded-full text-xs font-semibold ${viewingService.status === "Active" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>
                  {viewingService.status || "Unknown"}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 rounded-xl bg-[#f5f7f5]">
                  <p className="text-xs text-gray-500">Price</p>
                  <p className="text-lg font-bold text-[#193c32] mt-1">₹{viewingService.price ?? "—"}</p>
                </div>
                <div className="p-4 rounded-xl bg-[#f5f7f5]">
                  <p className="text-xs text-gray-500">Duration</p>
                  <p className="text-lg font-bold text-[#193c32] mt-1">{viewingService.duration || "—"}</p>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-[#193c32] mb-2">Features</h4>
                {Array.isArray(viewingService.features) && viewingService.features.length > 0 ? (
                  <ul className="list-disc pl-5 space-y-1 text-sm text-gray-600">
                    {viewingService.features.map((feature, index) => (
                      <li key={`${index}-${feature}`}>{feature}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-gray-400">No features added.</p>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setViewingService(null)}
                  className="px-5 py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const serviceToEdit = viewingService;
                    setViewingService(null);
                    handleEditService(serviceToEdit);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-[#193c32] text-white hover:bg-[#285647]"
                >
                  Edit Service
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add New Service Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">

          <div className="w-full max-w-4xl max-h-[95vh] overflow-y-auto bg-white rounded-[28px] shadow-2xl">

            {/* Green Header */}
            <div className="relative overflow-hidden bg-gradient-to-r from-[#123b30] to-[#0b2b23] px-8 py-7 rounded-t-[28px]">
              <div className="absolute -right-5 -top-20 w-64 h-64 rounded-full border-[35px] border-white/5" />

              <div className="relative flex justify-between items-center">
                <div className="flex items-center gap-5">
                  <div className="w-16 h-16 rounded-2xl bg-white/15 flex items-center justify-center text-white">
                    <BriefcaseBusiness size={30} />
                  </div>

                  <div>
                    <h2 className="text-2xl font-bold text-white">
                      {editingServiceId !== null ? "Edit Service" : "Add New Service"}
                    </h2>

                    <p className="text-sm text-green-100 mt-1">
                      {editingServiceId !== null ? "Update service details and image" : "Create a new service and add it to your list"}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={resetForm}
                  className="p-2 text-white hover:bg-white/10 rounded-full"
                >
                  <X size={25} />
                </button>
              </div>
            </div>

            {/* Form Body */}
            <form onSubmit={handleSaveService} className="p-7">

              <div className="grid grid-cols-1 md:grid-cols-[290px_1fr] gap-8">

                {/* Image Upload */}
                <div className="bg-[#f4f7f7] rounded-2xl p-5">
                  <div className="flex items-center gap-2 mb-4">
                    <ImagePlus size={19} className="text-[#176044]" />

                    <h3 className="font-semibold text-[#193c32]">
                      Service Image
                    </h3>
                  </div>

                  <label className="flex flex-col items-center justify-center min-h-[250px] border-2 border-dashed border-[#9db7ad] rounded-xl cursor-pointer hover:bg-green-50/60 transition overflow-hidden">
                    {preview ? (
                      <img
                        src={preview}
                        alt="Service preview"
                        className="w-full h-[250px] object-cover"
                      />
                    ) : (
                      <>
                        <div className="w-20 h-20 rounded-2xl bg-[#e2ece8] flex items-center justify-center text-[#176044] mb-4">
                          <ImagePlus size={38} />
                        </div>

                        <p className="font-semibold text-[#193c32]">
                          Upload Service Image
                        </p>

                        <p className="text-xs text-gray-500 text-center mt-2 px-3">
                          Drag & drop an image here, or click to browse
                        </p>

                        <div className="mt-5 flex items-center gap-2 px-5 py-2.5 bg-white border border-[#b5cec3] rounded-xl text-sm font-semibold text-[#193c32]">
                          <Upload size={16} />
                          Choose Image
                        </div>
                      </>
                    )}

                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>

                  <p className="text-xs text-gray-400 mt-3 text-center">
                    JPG, PNG or WEBP · Max 5 MB
                  </p>

                  {preview && (
                    <button
                      type="button"
                      onClick={() => {
                        if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
                        setPreview("");

                        setNewService((prev) => ({
                          ...prev,
                          image: null,
                        }));
                      }}
                      className="w-full mt-3 py-2 text-sm text-red-500 hover:bg-red-50 rounded-lg"
                    >
                      Remove Image
                    </button>
                  )}
                </div>

                {/* Service Details */}
                <div className="space-y-5">

                  {/* Service Name */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-semibold text-[#193c32] mb-2">
                      <Tag size={17} className="text-[#176044]" />
                      Service Name <span className="text-red-500">*</span>
                    </label>

                    <input
                      name="name"
                      value={newService.name}
                      onChange={handleChange}
                      placeholder="e.g. Home Cleaning"
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl outline-none focus:border-[#176044] focus:ring-2 focus:ring-green-100"
                    />
                  </div>

                  {/* Description */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-semibold text-[#193c32] mb-2">
                      <FileText size={17} className="text-[#176044]" />
                      Description <span className="text-red-500">*</span>
                    </label>

                    <textarea
                      name="description"
                      value={newService.description}
                      onChange={handleChange}
                      placeholder="Write a short description about the service..."
                      rows="4"
                      maxLength="200"
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl outline-none focus:border-[#176044] focus:ring-2 focus:ring-green-100 resize-none"
                    />

                    <p className="text-right text-xs text-gray-400 mt-1">
                      {newService.description.length}/200
                    </p>
                  </div>

                  {/* Price and Duration */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                    <div>
                      <label className="flex items-center gap-2 text-sm font-semibold text-[#193c32] mb-2">
                        <IndianRupee size={17} className="text-[#176044]" />
                        Price (₹) <span className="text-red-500">*</span>
                      </label>

                      <input
                        name="price"
                        type="number"
                        min="0"
                        value={newService.price}
                        onChange={handleChange}
                        placeholder="e.g. 499"
                        required
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl outline-none focus:border-[#176044] focus:ring-2 focus:ring-green-100"
                      />
                    </div>

                    <div>
                      <label className="flex items-center gap-2 text-sm font-semibold text-[#193c32] mb-2">
                        <Clock size={17} className="text-[#176044]" />
                        Duration <span className="text-red-500">*</span>
                      </label>

                      <input
                        name="duration"
                        value={newService.duration}
                        onChange={handleChange}
                        placeholder="e.g. 2-3 hours"
                        required
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl outline-none focus:border-[#176044] focus:ring-2 focus:ring-green-100"
                      />
                    </div>
                  </div>

                  {/* Status */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-semibold text-[#193c32] mb-2">
                      <Activity size={17} className="text-[#176044]" />
                      Service Status
                    </label>

                    <select
                      name="status"
                      value={newService.status}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl outline-none focus:border-[#176044] bg-white"
                    >
                      <option value="Active">🟢 Active</option>
                      <option value="Inactive">🔴 Inactive</option>
                    </select>
                  </div>

                  {/* Service Features */}
                  <div>
                    <label className="block text-sm font-semibold text-[#193c32] mb-2">
                      Service Features
                    </label>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={featureInput}
                        onChange={(e) =>
                          setFeatureInput(e.target.value)
                        }
                        placeholder="Enter service feature"
                        className="flex-1 min-w-0 border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-[#176044]"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddFeature();
                          }
                        }}
                      />

                      <button
                        type="button"
                        onClick={handleAddFeature}
                        className="bg-[#176044] hover:bg-[#0e392c] text-white px-5 rounded-xl font-medium"
                      >
                        Add
                      </button>
                    </div>

                    <div className="mt-3 space-y-2">
                      {newService.features.map((feature, index) => (
                        <div
                          key={index}
                          className="flex justify-between items-center gap-3 bg-gray-50 border border-gray-100 p-3 rounded-lg"
                        >
                          <span className="text-sm text-gray-700">
                            {feature}
                          </span>

                          <button
                            type="button"
                            onClick={() => handleRemoveFeature(index)}
                            className="text-red-500 hover:text-red-700 text-sm font-medium"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>

                    <p className="text-xs text-gray-400 mt-2">
                      Add multiple features for this service.
                    </p>
                  </div>

                </div>
              </div>

              {/* Footer Buttons */}
              <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-gray-200">

                <button
                  type="button"
                  onClick={resetForm}
                  disabled={saving}
                  className="px-7 py-3 border border-gray-300 rounded-xl font-semibold text-gray-600 hover:bg-gray-50 transition"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-[#176044] to-[#0e392c] text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      {editingServiceId !== null ? <Pencil size={18} /> : <Plus size={19} />}
                      {editingServiceId !== null ? "Update Service" : "Save Service"}
                    </>
                  )}
                </button>

              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminServices;
