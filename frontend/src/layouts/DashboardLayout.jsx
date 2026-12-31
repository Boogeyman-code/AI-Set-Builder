import { NavLink, Outlet, useNavigation } from "react-router-dom";
import { Button, LinearProgress } from "@mui/material";
import api from "../services/api";
import "../index.css";

export default function DashboardLayout() {
  const navigation = useNavigation();
  async function logout() {
    try {
      await api.post("/users/logout");
    } catch {
      /* Clear local state even when offline. */
    }
    sessionStorage.removeItem("token");
    window.location.replace("/");
  }
  return (
    <div className="shell">
      <header>
        <strong>◢ DJ / SET BUILDER</strong>
        <Button color="inherit" onClick={logout}>
          Sign out
        </Button>
      </header>
      <nav>
        {Object.entries({
          dashboard: "Dashboard",
          "create-set": "Create set",
          library: "My library",
          profile: "Profile",
          subscription: "Plans",
          settings: "Settings",
        }).map(([path, title]) => (
          <NavLink key={path} to={"/" + path}>
            {title}
          </NavLink>
        ))}
      </nav>
      {navigation.state !== "idle" && <LinearProgress />}
      <main>
        <Outlet />
      </main>
    </div>
  );
}
