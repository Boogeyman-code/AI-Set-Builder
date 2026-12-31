import { useState } from "react";
import Replies from "../components/Replies";
import { useLoaderData } from "react-router-dom";
import api from "../services/api";
import { download } from "../services/performance";
import useAction from "../services/useAction";
import Preview from "../components/Preview";
import Ledger from "../components/Ledger";
const tiers = ["Starter", "Pro", "Elite", "Ultimate"].map((p) => (
  <option key={p}>{p}</option>
));
export default function Admin() {
  const { members, releases, feedback, activity, invites, ledger } =
      useLoaderData(),
    { run, busy, message } = useAction();
  const [tab, choose] = useState("Releases"),
    [query, search] = useState("");
  const pending = releases.filter((r) => r.status === "Pending").length;
  function invite(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    run(
      () => api.post("/admin/invite", data),
      "Invitation sent to configured mailbox",
    );
  }
  function member(e, id) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    if (
      confirm(
        data.action + " for member #" + id + "? No payment will be collected.",
      )
    )
      run(() => api.put("/admin/member/" + id, data), "Account updated");
  }
  function review(e, id) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    run(() => api.put("/admin/review/" + id, data), "Release updated");
  }
  const groups = {
    Releases: pending,
    Members: members.length,
    Beta: members.filter((u) => u.usage.beta).length,
    Reports: feedback.filter((f) => f.status === "New").length,
    Ledger: ledger.length,
    Activity: activity.length,
  };
  return (
    <div className="workspace">
      <small>OPERATOR AREA</small>
      <h1>Admin dashboard</h1>
      <div className="dock">
        <div className="actions">
          {Object.entries(groups).map(([k, v]) => (
            <button key={k} aria-pressed={tab === k} onClick={() => choose(k)}>
              {k} · {v}
            </button>
          ))}
        </div>
        <div role="status">{message}</div>
      </div>
      {tab === "Releases" && (
        <>
          <h2>Rights review · {pending} pending</h2>
          <p>
            Check evidence and distribution terms before approving. Removal
            stops future file access.
          </p>
          {releases.map((r) => (
            <section className="panel" key={r.id}>
              <small>
                {r.status} · #{r.id} · Producer {r.owner}
              </small>
              <h3>
                {r.artist} · {r.title} {r.remix}
              </h3>
              <p>
                {r.genre} · ₹{r.price} ·{" "}
                {r.beta_allowed
                  ? "Beta downloads allowed"
                  : "No beta downloads"}{" "}
                · {r.exclusive ? "Exclusive" : "Standard"}
              </p>
              <p>{r.rights}</p>
              <div className="actions">
                <Preview id={r.id} />
                <button
                  onClick={() =>
                    run(
                      async () =>
                        download(
                          await api.get("/admin/proof/" + r.id, {
                            responseType: "blob",
                          }),
                          "proof-" + r.id + ".pdf",
                        ),
                      "Evidence downloaded",
                      false,
                    )
                  }
                >
                  Rights PDF
                </button>
              </div>
              {r.status !== "Withdrawn" && (
                <form onSubmit={(e) => review(e, r.id)}>
                  <label>
                    Decision
                    <select name="status" defaultValue="" required>
                      <option disabled value="">
                        Choose decision
                      </option>
                      <option>Approved</option>
                      <option>Rejected</option>
                      <option>Removed</option>
                    </select>
                  </label>
                  <label>
                    Reason shown to producer
                    <input
                      defaultValue={r.note}
                      name="note"
                      minLength={4}
                      maxLength={500}
                      required
                    />
                  </label>
                  <button disabled={busy}>Save review</button>
                </form>
              )}
            </section>
          ))}
        </>
      )}
      {tab === "Beta" && (
        <>
          <form className="panel" onSubmit={invite}>
            <h2>Invite a DJ</h2>
            <label>
              Email
              <input name="email" type="email" required />
            </label>
            <label>
              Trial tier
              <select defaultValue="Pro" name="tier">
                {tiers}
              </select>
            </label>
            <label>
              Days
              <input
                type="number"
                name="days"
                min={1}
                max={30}
                defaultValue={30}
                required
              />
            </label>
            <button disabled={busy}>Send invitation</button>
          </form>
          <p>
            Average feedback rating ·{" "}
            {feedback.length
              ? (
                  feedback.reduce((a, r) => a + r.rating, 0) / feedback.length
                ).toFixed(1)
              : "No ratings"}
          </p>
          {invites.map((r, i) => (
            <p key={i}>
              {r.email} · {r.tier} ·{" "}
              {r.used ? "Closed" : "Valid until " + r.expires.slice(0, 10)}
              {!r.used && (
                <button
                  disabled={busy}
                  onClick={() =>
                    run(
                      () =>
                        api.post("/admin/invite/cancel", {
                          email: r.email,
                          tier: r.tier,
                          days: r.days,
                        }),
                      "Invitation cancelled",
                    )
                  }
                >
                  Cancel invitation
                </button>
              )}
            </p>
          ))}
        </>
      )}
      {["Members", "Beta"].includes(tab) && (
        <>
          <input
            placeholder="Search members"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          <p>
            Monthly and annual passes grant full catalogue rights without
            collecting payment. Use Beta for test accounts.
          </p>
          {members
            .filter(
              (u) =>
                (tab === "Members" || u.usage.beta) &&
                [u.email, u.name]
                  .join(" ")
                  .toLowerCase()
                  .includes(query.toLowerCase()),
            )
            .map((u) => (
              <section className="panel" key={u.id}>
                <small>
                  #{u.id} ·{" "}
                  {u.blocked
                    ? "Suspended"
                    : u.verified
                      ? "Verified"
                      : "Unverified"}{" "}
                  {u.producer ? "· Producer" : ""}
                </small>
                <h3>
                  {u.name} · {u.email}
                </h3>
                <p>
                  {u.usage.plan} {u.usage.beta ? "trial" : ""} · {u.usage.used}/
                  {u.usage.limit} AI sets · {u.usage.credits} credits · Last
                  login {u.last_login?.slice(0, 10) || "Never"}
                </p>
                <form className="actions" onSubmit={(e) => member(e, u.id)}>
                  <select aria-label="Action" name="action">
                    {[
                      "Beta",
                      "Monthly",
                      "Annual",
                      "Revoke",
                      "Suspend",
                      "Restore",
                    ].map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                  <select aria-label="Tier" name="tier">
                    {tiers}
                  </select>
                  <button disabled={busy}>Apply</button>
                </form>
              </section>
            ))}
        </>
      )}
      {tab === "Reports" && (
        <>
          {!feedback.length && <p>No reports.</p>}
          {feedback.map((f) => (
            <section className="panel" key={f.id}>
              <small>
                Member #{f.user_id} · {f.kind} · {f.rating}/5 · Budget ₹
                {f.budget ?? "—"}
              </small>
              <p>{f.message}</p>
              <Replies ticket={f} />
              <select
                aria-label="Report status"
                disabled={busy}
                value={f.status}
                onChange={(e) =>
                  run(
                    () =>
                      api.put("/admin/feedback/" + f.id, null, {
                        params: { state: e.target.value },
                      }),
                    "Status saved",
                  )
                }
              >
                <option>New</option>
                <option>In review</option>
                <option>Resolved</option>
              </select>
            </section>
          ))}
        </>
      )}
      {tab === "Ledger" && (
        <>
          <section className="panel">
            <h2>Catalogue activity</h2>
            <p>
              Non-trial track value ₹
              {ledger.reduce((sum, r) => sum + (r.beta ? 0 : r.price), 0)} ·{" "}
              {new Set(ledger.filter((r) => !r.beta).map((r) => r.dj)).size}{" "}
              acquiring DJs
            </p>
            <p>
              Payments are disabled. Track value measures usage only.
              Subscription revenue and profit are unavailable.
            </p>
          </section>
          <Ledger rows={ledger} />
        </>
      )}
      {tab === "Activity" &&
        activity.map((a) => (
          <p key={a.id}>
            {a.created.slice(0, 16)} · #{a.user_id} · {a.action}
          </p>
        ))}
    </div>
  );
}
