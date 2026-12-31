import { useState } from "react";
import { TextField, Button, Alert } from "@mui/material";
import { download } from "../services/performance";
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
    <>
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
      <section className="workspace narrow">
        <h2>Account data</h2>
        <p>
          Download your profile, sets, preferences, reports and acquisition
          records. Media and rights documents are excluded.
        </p>
        <button
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              download(
                JSON.stringify(await api.get("/users/export"), null, 2),
                "dj-account.json",
              );
            } catch (e) {
              setMessage(e.message);
            } finally {
              setBusy(false);
            }
          }}
        >
          Export JSON
        </button>
        <details>
          <summary>Close my account</summary>
          <p>
            This permanently removes saved sets, favourites, preferences and
            reports, ends access and anonymizes your login. Acquisition, audit
            and subscription records remain. Admins and producers with
            submissions must request review through Help.
          </p>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const data = Object.fromEntries(new FormData(e.currentTarget));
              if (!confirm("Permanently close this account and lose access?"))
                return;
              setBusy(true);
              try {
                await api.post("/users/close", data);
                sessionStorage.removeItem("token");
                window.location.replace("/");
              } catch (e) {
                setMessage(e.message);
                setBusy(false);
              }
            }}
          >
            <label>
              Current password
              <input type="password" required name="password" />
            </label>
            <label>
              Type DELETE
              <input name="confirm" required pattern="DELETE" />
            </label>
            <button disabled={busy}>Permanently close account</button>
          </form>
        </details>
      </section>
    </>
  );
}
