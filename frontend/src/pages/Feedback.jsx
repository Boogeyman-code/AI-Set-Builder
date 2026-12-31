import Replies from "../components/Replies";
import { useLoaderData } from "react-router-dom";
import useAction from "../services/useAction";
import api from "../services/api";
export default function Feedback() {
  const rows = useLoaderData(),
    { busy, run, message } = useAction();
  function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    if (!data.budget) delete data.budget;
    run(async () => {
      await api.post("/feedback", data);
      form.reset();
    }, "Report submitted");
  }
  return (
    <div className="workspace narrow">
      <small>DJ FEEDBACK</small>
      <h1>How did your set go?</h1>
      <section className="panel">
        <h2>Help centre</h2>
        <details>
          <summary>How do I build a one-hour set?</summary>
          <p>
            Choose Standard for 25 tracks, Club for 30 or Festival for 35. Allow
            another 20% for backups when enabled. Check repeats before
            exporting.
          </p>
        </details>
        <details>
          <summary>Why can’t I find a song?</summary>
          <p>
            AI can suggest unavailable titles. Only approved releases appear in
            Music pool. Use your own CSV or XML collection for known tracks.
          </p>
        </details>
        <details>
          <summary>What if my download stops?</summary>
          <p>
            Retry from Music pool while the release is available. Owned tracks
            cost no extra credits. Trial access ends with your pass.
          </p>
        </details>
        <details>
          <summary>Need support or a takedown?</summary>
          <p>
            Send an Account or Copyright report below with the release number
            and relevant details. Never include passwords. Track its status
            under My reports.
          </p>
        </details>
      </section>
      <form className="panel" onSubmit={submit}>
        <label>
          Category
          <select name="kind">
            {["Music quality", "Bug", "Suggestion", "Account", "Copyright"].map(
              (k) => (
                <option key={k}>{k}</option>
              ),
            )}
          </select>
        </label>
        <label>
          Overall rating
          <select name="rating">
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {n} / 5
              </option>
            ))}
          </select>
        </label>
        <label>
          What worked or went wrong? Include relevant set or track numbers.
          <textarea name="message" required minLength={8} maxLength={2500} />
        </label>
        <label>
          What would you pay monthly? ₹ (optional)
          <input type="number" min={0} max={100000} name="budget" />
        </label>
        <button disabled={busy}>Send feedback</button>
        <p role="status">{message}</p>
      </form>
      <h2>My reports</h2>
      {rows.map((r) => (
        <article className="panel" key={r.id}>
          <small>
            {r.kind} · {r.status}
          </small>
          <p>{r.message}</p>
          <Replies ticket={r} />
        </article>
      ))}
    </div>
  );
}
