import { useState } from "react";
import { TextField, Button, Alert } from "@mui/material";
import api from "../services/api";
export default function Settings() {
  const [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await api.put(
        "/users/password",
        Object.fromEntries(new FormData(e.currentTarget)),
      );
      sessionStorage.removeItem("token");
      window.location.replace("/");
    } catch (error) {
      setMessage(error.message);
      setBusy(false);
    }
  }
  return (
    <form className="narrow" onSubmit={submit}>
      <h1>Change password</h1>
      <p>This will sign you out on all devices.</p>
      <TextField
        required
        autoComplete="current-password"
        fullWidth
        margin="normal"
        type="password"
        name="current"
        label="Current password"
      />
      <TextField
        required
        autoComplete="new-password"
        fullWidth
        margin="normal"
        type="password"
        name="replacement"
        label="New password"
        helperText="At least 12 characters, up to 72 bytes"
      />
      {message && <Alert severity="error">{message}</Alert>}
      <Button disabled={busy} type="submit" variant="contained">
        Change password
      </Button>
    </form>
  );
}
