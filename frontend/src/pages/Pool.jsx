import { useState } from "react";
import { useLoaderData, useLocation, Link } from "react-router-dom";
import api from "../services/api";
import useAction from "../services/useAction";
import Preview from "../components/Preview";
import { download } from "../services/performance";
export default function Pool() {
  const { releases, usage, history } = useLoaderData(),
    titles = useLocation().state?.titles || [];
  const [query, setQuery] = useState(""),
    [mode, filter] = useState(titles.length ? "Matches" : "All"),
    [selected, select] = useState([]);
  const { run, busy, message } = useAction();
  const shown = releases.filter(
    (r) =>
      (mode === "All" ||
        (mode === "Favourites" && r.star) ||
        (mode === "Owned" && r.owned) ||
        (mode === "Matches" &&
          titles.some(
            ([t, a, m = ""]) =>
              t.toLowerCase() === r.title.toLowerCase() &&
              a.toLowerCase() === r.artist.toLowerCase() &&
              m.toLowerCase() === r.remix.toLowerCase(),
          ))) &&
      [r.artist, r.title, r.genre, r.key, r.remix, r.bpm]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const crate = releases.filter((r) => selected.includes(r.id));
  const credits = (items) =>
    items.reduce((sum, r) => sum + (r.owned || r.mine ? 0 : r.credits), 0);
  function acquire(items) {
    const expected = credits(items);
    if (
      expected &&
      !confirm(
        "Acquire " +
          items.length +
          " track(s) for " +
          expected +
          " credits? Your account keeps the acquisition if the transfer is interrupted.",
      )
    )
      return;
    run(async () => {
      const blob = await api.post(
        "/pool/download",
        { ids: items.map((r) => r.id), expected, period: usage.period },
        { responseType: "blob", timeout: 300000 },
      );
      const wav = (await blob.slice(0, 4).text()) === "RIFF";
      download(
        blob,
        items.length > 1
          ? "DJ-crate.zip"
          : "release-" + items[0].id + (wav ? ".wav" : ".mp3"),
      );
      select([]);
    }, "Download ready");
  }
  const tracks = crate.map(({ artist, title, bpm, energy, key, remix }) => ({
    artist,
    title,
    bpm,
    energy,
    key,
    remix,
  }));
  return (
    <div className="workspace">
      <small>DISCOVER · {usage.credits} CREDITS</small>
      <h1>Music pool</h1>
      <p>
        Listen to previews for free. Each acquisition uses the credits shown.
        Re-downloads of owned tracks are free while available.
      </p>
      {usage.beta && (
        <p>
          Beta downloads require producer opt-in and do not generate earnings.
          Trial access ends with your pass.
        </p>
      )}
      <div className="row">
        <input
          aria-label="Search catalogue"
          placeholder="Artist, track, genre, BPM or key"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          aria-label="Collection"
          value={mode}
          onChange={(e) => filter(e.target.value)}
        >
          {[
            "All",
            "Favourites",
            "Owned",
            ...(titles.length ? ["Matches"] : []),
          ].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </div>
      <div className="dock">
        <div className="row">
          <b>
            {crate.length} selected · {credits(crate)} credits
          </b>
          <button
            disabled={busy || !crate.length}
            onClick={() => acquire(crate)}
          >
            Download selection
          </button>
          <button
            disabled={!shown.length}
            onClick={() => select(shown.map((r) => r.id))}
          >
            Select visible
          </button>
          <button onClick={() => select([])}>Clear</button>
          {crate.length > 0 && (
            <Link to="/create-set" state={{ tracks }}>
              Build set
            </Link>
          )}
        </div>
        <div role="status">{message}</div>
      </div>
      {!shown.length && (
        <section className="panel">
          {releases.length
            ? "No matches. Change your filter or search."
            : "No approved releases yet. You can still build sets from your own library."}
        </section>
      )}
      {shown.map((r) => (
        <article className="panel" key={r.id}>
          <div className="row">
            <label>
              <input
                type="checkbox"
                checked={selected.includes(r.id)}
                onChange={(e) =>
                  select(
                    e.target.checked
                      ? [...selected, r.id]
                      : selected.filter((id) => id !== r.id),
                  )
                }
              />{" "}
              {r.artist} · {r.title} {r.remix}
            </label>
            <small>
              #{r.id} · {r.genre} · {r.bpm} BPM · {r.key}{" "}
              {r.exclusive ? "· Exclusive" : ""}
            </small>
          </div>
          <div className="actions">
            <Preview id={r.id} />
            <button
              disabled={busy}
              onClick={() =>
                run(() => api.post("/pool/star/" + r.id), "Favourites updated")
              }
            >
              {r.star ? "★ Saved" : "☆ Save"}
            </button>
            <button disabled={busy} onClick={() => acquire([r])}>
              {r.owned || r.mine
                ? "Download again"
                : "Download · " + r.credits + " credits"}
            </button>
            ₹{r.price}
          </div>
        </article>
      ))}
      <h2>Acquisition history</h2>
      {!history.length && <p>No downloads yet.</p>}
      {history.map((a) => (
        <p key={a.id}>
          {a.created.slice(0, 10)} · Track #{a.track} · {a.credits} credits{" "}
          {a.beta ? "· Trial" : ""}
        </p>
      ))}
    </div>
  );
}
