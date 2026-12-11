// Backend base URL.
// Local dev  -> http://localhost:8081 (default)
// Production -> set VITE_API_URL in your hosting dashboard (e.g. https://urbancare-api.onrender.com)
export const API_BASE = (
  import.meta.env.VITE_API_URL || "http://localhost:8081"
).replace(/\/+$/, "");
