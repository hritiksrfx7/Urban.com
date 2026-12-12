const isLocal = ["localhost", "127.0.0.1"].includes(window.location.hostname);

export const API_BASE = (
  import.meta.env.VITE_API_URL ||
  (isLocal ? "http://localhost:8081" : "https://urban-com.onrender.com")
).replace(/\/+$/, "");