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
  async (e) => {
    if (e.response?.status === 401 && !e.config.url.startsWith("/auth/")) {
      sessionStorage.removeItem("token");
      window.location.replace("/");
    }
    let body = e.response?.data;
    if (body instanceof Blob)
      try {
        body = JSON.parse(await body.text());
      } catch {
        body = null;
      }
    const detail = body?.detail;
    throw new Error(
      Array.isArray(detail)
        ? detail
            .map((item) =>
              [item.loc?.slice(1).join("."), item.msg]
                .filter(Boolean)
                .join(" — "),
            )
            .join(". ")
        : typeof detail === "string"
          ? detail
          : e.response?.status === 429
            ? "Too many requests. Please wait a minute."
            : "Service unavailable. Check your connection and retry.",
    );
  },
);
export default client;
