import { useState } from "react";
import { useLoaderData } from "react-router-dom";
import useAction from "../services/useAction";
import api from "../services/api";
import Ledger from "../components/Ledger";
import Preview from "../components/Preview";

export default function Studio() {
  const { enrolled, releases, ledger } = useLoaderData();
  const { busy, run, message } = useAction();
  const [price, setPrice] = useState("149");
  function upload(e) {
    e.preventDefault();
    const form = e.currentTarget,
      fields = Object.fromEntries(new FormData(form));
    const { audio, proof, ...info } = fields;
    const data = new FormData();
    data.append("audio", audio);
    data.append("proof", proof);
    data.append("metadata", JSON.stringify(info));
    run(async () => {
      await api.post("/pool/upload", data, { timeout: 300000 });
      form.reset();
      setPrice("149");
    }, "Submitted for rights review.");
  }
  return (
    <div className="workspace">
      <small>CREATOR WORKSPACE</small>
      <h1>Producer studio</h1>
      {!enrolled ? (
        <section className="panel">
          <h2>Publish your music</h2>
          <p>
            Free to join. Choose your price and receive 80% of eligible track
            value. Every release needs rights approval.
          </p>
          <button
            disabled={busy}
            onClick={() =>
              run(() => api.post("/pool/producer"), "Producer profile active")
            }
          >
            Activate free producer profile
          </button>
          <p role="status">{message}</p>
        </section>
      ) : (
        <>
          <section className="panel">
            <h2>Submit a release</h2>
            <form onSubmit={upload}>
              <div className="grid">
                {["title", "artist", "genre", "remix", "key"].map((k) => (
                  <label key={k}>
                    {k === "remix" ? "Remix / edit (optional)" : k}
                    <input
                      name={k}
                      required={k !== "remix"}
                      maxLength={k === "key" ? 16 : 60}
                    />
                  </label>
                ))}
                <label>
                  BPM
                  <input name="bpm" type="number" min={30} max={300} required />
                </label>
                <label>
                  Energy / 100
                  <input
                    name="energy"
                    type="number"
                    min={0}
                    max={100}
                    required
                  />
                </label>
                <label>
                  Price in ₹ (0–499)
                  <input
                    name="price"
                    type="number"
                    min={0}
                    max={499}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                  />
                </label>
              </div>
              <div className="forecast">
                {Math.ceil(Number(price) / 50)} credits · ₹
                {(Number(price) * 0.8).toFixed(2)} per eligible acquisition
              </div>
              <label>
                Master audio · MP3 or WAV, up to 100 MB
                <input required type="file" name="audio" accept=".mp3,.wav" />
              </label>
              <label>
                Private rights evidence · PDF, up to 4 MB
                <input required type="file" name="proof" accept=".pdf" />
              </label>
              <label>
                Describe who owns the recording and what rights you have to
                distribute it
                <textarea
                  minLength={12}
                  maxLength={1500}
                  name="rights"
                  required
                />
              </label>
              <label>
                <input type="checkbox" name="exclusive" value="true" />{" "}
                Exclusive · Pro and above
              </label>
              <label>
                <input type="checkbox" name="beta_allowed" value="true" /> Allow
                unpaid full downloads by beta testers. Copies already downloaded
                cannot be recalled.
              </label>
              <label>
                <input type="checkbox" required /> I am authorized to offer this
                release for preview and distribution.
              </label>
              <button disabled={busy}>Submit for review</button>
            </form>
          </section>
          <p role="status">{message}</p>
          <h2>My releases</h2>
          {!releases.length && <p>Submitted tracks will appear here.</p>}
          {releases.map((r) => (
            <article className="panel" key={r.id}>
              <small>
                #{r.id} · {r.status} ·{" "}
                {ledger.filter((a) => a.track === r.id).length} acquisitions
              </small>
              <h3>
                {r.artist} · {r.title} · ₹{r.price}
              </h3>
              <p>{r.note}</p>
              <div className="actions">
                <Preview id={r.id} />
                {r.status !== "Withdrawn" && (
                  <button
                    disabled={busy}
                    onClick={() =>
                      confirm("Remove this release from the pool?") &&
                      run(() => api.post("/pool/withdraw/" + r.id), "Withdrawn")
                    }
                  >
                    Withdraw
                  </button>
                )}
              </div>
            </article>
          ))}
          <Ledger rows={ledger} />
        </>
      )}
    </div>
  );
}
