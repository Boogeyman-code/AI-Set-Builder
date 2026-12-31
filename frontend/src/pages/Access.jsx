import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import api from "../services/api";
export default function Access() {
  const loc = useLocation(),
    params = new URLSearchParams(loc.search);
  const [kind, token] = loc.hash.slice(1).split("/");
  const purpose = kind || (params.get("mode") === "reset" ? "reset" : "verify");
  const [message, set] = useState(
      params.get("sent") ? "Check your email to verify your account." : "",
    ),
    [busy, wait] = useState(false),
    [done, finish] = useState(false);
  async function submit(e) {
    e.preventDefault();
    wait(true);
    try {
      const fields = Object.fromEntries(new FormData(e.target));
      const result = await api.post(
        fields.code
          ? "/auth/verify-code"
          : token
            ? "/auth/confirm"
            : "/auth/request",
        {
          purpose,
          token,
          ...fields,
        },
      );
      set(result.message);
      finish(!!token || !!fields.code || purpose !== "verify");
    } catch (err) {
      set(err.message);
    } finally {
      wait(false);
    }
  }
  return (
    <main className="workspace narrow">
      <section className="panel">
        <small>DJ / SET BUILDER</small>
        <h1>
          {
            {
              verify: "Verify email",
              reset: "Reset password",
              invite: "Accept invitation",
            }[purpose]
          }
        </h1>
        {purpose === "invite" && (
          <p>
            Use the account registered to the invited email. If you are new,
            register first and reopen this link.
          </p>
        )}
        {!done && !token && purpose === "verify" && (
          <form onSubmit={submit}>
            <label>
              Registered email
              <input name="email" type="email" required />
            </label>
            <label>
              8-digit verification code
              <input
                name="code"
                autoComplete="one-time-code"
                inputMode="numeric"
                pattern="[0-9]{8}"
                required
              />
            </label>
            <button disabled={busy}>Verify code</button>
            <p>Or open your email link. Request a new one below.</p>
          </form>
        )}
        <p role="status">{message}</p>
        {!done && (
          <form onSubmit={submit}>
            {!token ? (
              <label>
                Email address
                <input name="email" type="email" required />
              </label>
            ) : purpose === "reset" ? (
              <label>
                New password
                <input
                  type="password"
                  minLength={12}
                  maxLength={72}
                  name="password"
                  required
                />
              </label>
            ) : null}
            <button disabled={busy}>{token ? "Confirm" : "Send email"}</button>
          </form>
        )}
        <p>
          <Link to="/">Sign in</Link> · <Link to="/register">Register</Link>
        </p>
      </section>
    </main>
  );
}
