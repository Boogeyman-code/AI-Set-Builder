import axios from "axios";
const client = axios.create({ baseURL: "/api", timeout: 105000 });
client.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("token");
  if (token && !config.url.startsWith("/auth/"))
    config.headers.Authorization = "Bearer " + token;
  return config;
});
client.interceptors.response.use(
  (r) => r.data,
  (e) => {
    if (e.response?.status === 401 && !e.config.url.startsWith("/auth/")) {
      sessionStorage.removeItem("token");
      window.location.replace("/");
    }
    const detail = e.response?.data?.detail;
    throw new Error(
      typeof detail === "string"
        ? detail
        : e.response?.status === 429
          ? "Too many requests. Please wait a minute."
          : "Service unavailable. Check your connection and retry.",
    );
  },
);
export default client;
