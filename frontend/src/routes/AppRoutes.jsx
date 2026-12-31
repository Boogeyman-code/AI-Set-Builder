import {
  createBrowserRouter,
  RouterProvider,
  redirect,
  Link,
  useRouteError,
} from "react-router-dom";
import Login from "../pages/Login";
import Register from "../pages/Register";
import DashboardLayout from "../layouts/DashboardLayout";
import api from "../services/api";

function Failure() {
  const error = useRouteError();
  return (
    <main style={{ padding: 36 }}>
      <h1>Unable to open page</h1>
      <p role="alert">
        {error.status === 404
          ? "Page not found"
          : error.message || "Please try again."}
      </p>
      <Link style={{ color: "#67e8f9" }} to="/dashboard">
        Dashboard
      </Link>{" "}
      ·{" "}
      <Link style={{ color: "#67e8f9" }} to="/">
        Sign in
      </Link>
    </main>
  );
}
const page = (path, load, url) => ({
  path,
  lazy: async () => ({ Component: (await load()).default }),
  loader: async ({ params }) => {
    if (!sessionStorage.getItem("token")) return redirect("/");
    return url ? api.get(typeof url === "function" ? url(params) : url) : null;
  },
});
const router = createBrowserRouter([
  { path: "/", Component: Login },
  {
    path: "/access",
    lazy: async () => ({
      Component: (await import("../pages/Access")).default,
    }),
  },
  { path: "/login", loader: () => redirect("/") },
  { path: "/register", Component: Register },
  {
    Component: DashboardLayout,
    loader: () =>
      sessionStorage.getItem("token") ? api.get("/dashboard/") : redirect("/"),
    errorElement: <Failure />,
    children: [
      page("/pool", () => import("../pages/Pool"), "/pool/"),
      page("/producer", () => import("../pages/Studio"), "/pool/studio"),
      page("/feedback", () => import("../pages/Feedback"), "/feedback"),
      page("/admin", () => import("../pages/Admin"), "/admin"),
      page("/dashboard", () => import("../pages/Dashboard"), "/dashboard/"),
      page("/create-set", () => import("../pages/CreateSet"), "/dashboard/"),
      page("/library", () => import("../pages/MyLibrary"), "/sets/"),
      page(
        "/library/:id",
        () => import("../pages/GeneratedSet"),
        (p) => "/sets/" + Number(p.id),
      ),
      page("/profile", () => import("../pages/Profile"), "/users/me"),
      page("/settings", () => import("../pages/Settings")),
      page(
        "/subscription",
        () => import("../pages/subscription"),
        "/payments/plans",
      ),
      { path: "/pricing", loader: () => redirect("/subscription") },
      { path: "*", Component: Failure },
    ],
  },
]);
export default function AppRoutes() {
  return <RouterProvider router={router} />;
}
