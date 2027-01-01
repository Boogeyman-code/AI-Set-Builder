import { useState, useRef, useEffect } from "react";
import {
  useRevalidator,
  useOutletContext,
  useLoaderData,
  useNavigate,
  Link,
} from "react-router-dom";
import {
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  TextField,
} from "@mui/material";
import api from "../services/api";
import {
  timeline,
  plain,
  csv,
  m3u,
  rekordbox,
  download,
  label,
} from "../services/performance";

export default function GeneratedSet() {
  const item = useLoaderData();
  return <Performance key={item.id} item={item} />;
}
function parse(raw) {
  try {
    const p = JSON.parse(raw);
    return p?.version && Array.isArray(p.tracks) ? p : null;
  } catch {
    return null;
  }
}
function Performance({ item }) {
  const { usage } = useOutletContext();
  const navigate = useNavigate();
  const [plan, setPlan] = useState(() => parse(item.generated_set));
  const [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false),
    [editing, setEditing] = useState(null);
  const [playing, setPlaying] = useState("");
  const [report, setReport] = useState(null);
  const revalidator = useRevalidator();
  const checks = report?.version === plan?.version ? report?.rows : null;
  async function check() {
    setBusy(true);
    try {
      const data = await api.get("/sets/" + item.id + "/check");
      setReport(data);
      setMessage(
        data.version === plan.version
          ? "Checks complete"
          : "Reload to check the latest version.",
      );
    } catch (e) {
      setMessage(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function replace(index) {
    if (
      !confirm(
        "Replace this track immediately for one AI generation? This overwrites its metadata and file path.",
      )
    )
      return;
    setBusy(true);
    try {
      const next = await api.post(
        "/sets/" + item.id + "/replace",
        { index, version: plan.version },
        { timeout: 135000 },
      );
      setPlan(next);
      setMessage("Alternative saved. Check its metadata before playing.");
      await revalidator.revalidate();
    } catch (e) {
      setMessage(e.message);
    } finally {
      setBusy(false);
    }
  }
  const dragged = useRef(null);
  useEffect(
    () => () => {
      if (playing) URL.revokeObjectURL(playing);
    },
    [playing],
  );
  const rows = plan ? timeline(plan) : [];
  const text = plan ? plain(rows) : item.generated_set;
  const name = "DJ-set-" + item.id;
  async function save(tracks) {
    if (busy) return;
    setBusy(true);
    setMessage("");
    try {
      const saved = await api.put("/sets/" + item.id, {
        version: plan.version,
        tracks,
      });
      setPlan(saved);
      setEditing(null);
      setMessage("Changes saved");
    } catch (e) {
      setMessage(e.message);
    } finally {
      setBusy(false);
    }
  }
  function move(from, to, swap = false) {
    if (from == null || from === to || to < 0 || to >= rows.length) return;
    const tracks = [...plan.tracks];
    if (swap) {
      [tracks[from], tracks[to]] = [tracks[to], tracks[from]];
    } else tracks.splice(to, 0, tracks.splice(from, 1)[0]);
    save(tracks);
  }
  async function remove() {
    if (
      !confirm(
        "Delete this set permanently? This will not restore your allowance.",
      )
    )
      return;
    try {
      await api.delete("/sets/" + item.id);
      navigate("/library", { replace: true });
    } catch (e) {
      setMessage(e.message);
    }
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setMessage("Copied");
    } catch {
      setMessage("Select the text to copy manually.");
    }
  }
  function file(ext, get) {
    try {
      download(get(), name + "." + ext);
      setMessage("Export prepared");
    } catch (e) {
      setMessage(e.message);
    }
  }
  function edit(e) {
    e.preventDefault();
    const updated = Object.fromEntries(new FormData(e.currentTarget));
    for (const k of ["energy", "bpm"])
      updated[k] = updated[k] ? Number(updated[k]) : null;
    const tracks = [...plan.tracks];
    tracks[editing] = updated;
    save(tracks);
  }
  return (
    <>
      <Link className="controls" to="/library">
        ← My library
      </Link>
      <h1>
        {item.event_type} · {item.genre}
      </h1>
      <p>
        {item.duration} · {item.crowd_type}{" "}
        {plan && " · " + plan.style + " · " + plan.rate + " tracks/hour"}
      </p>
      {plan && (
        <>
          <button className="controls" disabled={busy} onClick={check}>
            Check repeats and music pool
          </button>
          {checks && (
            <p role="status">
              {checks.filter((c) => c.matches.length).length} of {checks.length}{" "}
              match approved pool metadata ·{" "}
              {checks.filter((c) => c.previous).length} also in other sets.
              Check audio and rights separately.
            </p>
          )}
          <div className="forecast">
            <b>
              {plan.count} main + {rows.length - plan.count} backup
            </b>{" "}
            ·{" "}
            {plan.source === "catalogue"
              ? "Imported metadata"
              : "AI estimates · verify before performing"}
            <div className="energy" aria-label="Track energy chart">
              {rows.slice(0, plan.count).map((r, i) => (
                <span
                  key={i}
                  title={label(r) + " · " + (r.energy ?? "Unknown")}
                  style={{
                    height: (r.energy ?? 5) + "%",
                    opacity: r.energy == null ? 0.25 : 1,
                  }}
                />
              ))}
            </div>
            {plan.notes && <p>{plan.notes}</p>}
          </div>
          <p>
            Times show planned mix windows in the set. Verify cue points in your
            DJ software. Drag to reorder or use the arrows.
          </p>
        </>
      )}
      <div className="controls actions">
        <button onClick={copy}>Copy</button>
        <button onClick={() => file("txt", () => text)}>TXT</button>
        <Link
          to="/pool"
          state={{ titles: rows.map((t) => [t.title, t.artist, t.remix]) }}
        >
          Find tracks in pool
        </Link>
        {usage.plan === "Free" ? (
          <Link to="/subscription">Explore DJ exports</Link>
        ) : (
          <button onClick={() => window.print()}>Print / PDF</button>
        )}
        {plan && usage.plan !== "Free" && (
          <>
            <button onClick={() => file("csv", () => csv(rows))}>CSV</button>
            <button
              onClick={() => file("m3u8", () => m3u(rows.slice(0, plan.count)))}
            >
              M3U8
            </button>
            <button
              onClick={() => file("xml", () => rekordbox(rows, plan.count))}
            >
              Rekordbox XML
            </button>
          </>
        )}
        <Button color="error" disabled={busy} onClick={remove}>
          Delete
        </Button>
        <div role="status">{busy ? "Working…" : message}</div>
      </div>
      {plan ? (
        <>
          <details className="controls">
            <summary>Preview a local audio file</summary>
            <input
              type="file"
              accept="audio/*"
              onChange={(e) => {
                if (e.target.files[0])
                  setPlaying(URL.createObjectURL(e.target.files[0]));
              }}
            />
            {playing && <audio controls src={playing} />}
          </details>
          {rows.map((t, i) => (
            <section key={i}>
              {(i === 0 ||
                i === plan.count ||
                (i < plan.count && t.phase !== rows[i - 1].phase)) && (
                <h2>{i === plan.count ? "Backup tracks" : t.phase}</h2>
              )}
              <article
                className="track"
                draggable={!busy}
                onDragStart={(e) => {
                  dragged.current = i;
                  e.dataTransfer.setData("text/plain", String(i));
                }}
                onDragEnd={() => (dragged.current = null)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  move(dragged.current, i);
                  dragged.current = null;
                }}
              >
                <div>
                  <small>
                    {i + 1} ·{" "}
                    {t.start
                      ? t.start + " – " + t.end + " · " + t.play + "s"
                      : t.phase}
                  </small>
                  <h3>{label(t)}</h3>
                  <span>
                    {t.bpm ?? "—"} BPM · {t.key || "Key unknown"} · Energy{" "}
                    {t.energy == null ? "—" : t.energy + "%"}
                  </span>
                  <p>{t.hint}</p>
                  {checks?.[i] && (
                    <div>
                      {checks[i].previous && (
                        <Link to={"/library/" + checks[i].previous}>
                          Also in set #{checks[i].previous}
                        </Link>
                      )}
                      {!checks[i].matches.length ? (
                        <p>No exact pool match · unverified</p>
                      ) : (
                        checks[i].matches.map((m) => (
                          <p key={m.id}>
                            Pool #{m.id} · {m.bpm} BPM · {m.key}{" "}
                            {(m.bpm !== t.bpm || m.key !== t.key) &&
                              "· Review tags"}
                          </p>
                        ))
                      )}
                    </div>
                  )}
                </div>
                <div className="controls actions">
                  <button
                    hidden={plan.source === "catalogue"}
                    disabled={busy || !usage.remaining}
                    onClick={() => replace(i)}
                  >
                    AI replace · 1 generation
                  </button>
                  <button
                    disabled={busy || i === 0}
                    aria-label={"Move up " + (i + 1)}
                    onClick={() => move(i, i - 1)}
                  >
                    ↑
                  </button>
                  <button
                    disabled={busy || i === rows.length - 1}
                    aria-label={"Move down " + (i + 1)}
                    onClick={() => move(i, i + 1)}
                  >
                    ↓
                  </button>
                  <button
                    disabled={busy}
                    onClick={() => {
                      setMessage("");
                      setEditing(i);
                    }}
                  >
                    Edit / replace
                  </button>
                  {i < plan.count && rows.length > plan.count && (
                    <select
                      disabled={busy}
                      aria-label="Swap with backup"
                      value=""
                      onChange={(e) => move(i, Number(e.target.value), true)}
                    >
                      <option value="">Swap backup</option>
                      {rows.slice(plan.count).map((b, j) => (
                        <option key={j} value={plan.count + j}>
                          {label(b)}
                        </option>
                      ))}
                    </select>
                  )}
                  <a
                    href={
                      "https://open.spotify.com/search/" +
                      encodeURIComponent(label(t))
                    }
                    target="_blank"
                    rel="noreferrer"
                  >
                    Spotify search
                  </a>
                  <a
                    href={
                      "https://www.youtube.com/results?search_query=" +
                      encodeURIComponent(label(t))
                    }
                    target="_blank"
                    rel="noreferrer"
                  >
                    YouTube search
                  </a>
                </div>
              </article>
            </section>
          ))}
          <Dialog open={editing !== null} onClose={() => setEditing(null)}>
            <DialogTitle>Edit or replace track</DialogTitle>
            <DialogContent>
              {editing !== null && (
                <form onSubmit={edit} key={editing}>
                  {[
                    "artist",
                    "title",
                    "remix",
                    "bpm",
                    "key",
                    "energy",
                    "path",
                  ].map((k) => (
                    <TextField
                      key={k}
                      name={k}
                      fullWidth
                      margin="dense"
                      required={["artist", "title"].includes(k)}
                      label={
                        k === "path" ? "Local file path (for DJ exports)" : k
                      }
                      defaultValue={plan.tracks[editing][k] ?? ""}
                    />
                  ))}
                  <p role="status">{message}</p>
                  <Button color="secondary" onClick={() => setEditing(null)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={busy} variant="contained">
                    Save track
                  </Button>
                </form>
              )}
            </DialogContent>
          </Dialog>
        </>
      ) : (
        <pre>{text}</pre>
      )}
    </>
  );
}
