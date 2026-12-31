export function clock(s) {
  return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60]
    .map((x) => String(x).padStart(2, "0"))
    .join(":");
}
export function timeline(plan) {
  const { count, minutes, tracks } = plan;
  const time = (i) => Math.round((i * minutes * 60) / count);
  const reserves = [
    "Crowd recovery",
    "Dance-floor filler",
    "Energy lift",
    "Sing-along",
    "Genre bridge",
    "Encore",
  ];
  return tracks.map((t, i) => {
    const phase =
      i >= count
        ? "Reserve · " + reserves[(i - count) % 6]
        : i < Math.round((count * 4) / 30)
          ? "Opening"
          : i < Math.round((count * 11) / 30)
            ? "Warm-up"
            : i < Math.round((count * 25) / 30)
              ? "Peak"
              : "Closing";
    const next = i < count - 1 ? tracks[i + 1] : null;
    let hint = next ? "Check phrasing and cue by ear" : "";
    if (next && t.bpm && next.bpm)
      hint =
        Math.abs(t.bpm - next.bpm) > 6
          ? "Tempo shift · use a breakdown"
          : "Blend over 16 bars";
    const key = /^(1[0-2]|[1-9])[AB]$/;
    if (next && key.test(t.key) && key.test(next.key)) {
      const distance = Math.abs(parseInt(t.key) - parseInt(next.key));
      hint +=
        distance === 0 ||
        (t.key.at(-1) === next.key.at(-1) && [1, 11].includes(distance))
          ? " · compatible keys"
          : " · avoid melodic overlap";
    }
    return {
      ...t,
      phase,
      hint,
      start: i < count ? clock(time(i)) : "",
      end: i < count ? clock(time(i + 1)) : "",
      play: i < count ? time(i + 1) - time(i) : 0,
    };
  });
}
export const label = (t) =>
  t.artist + " — " + t.title + (t.remix ? " (" + t.remix + ")" : "");
export function plain(rows) {
  return rows
    .map((t, i) =>
      [
        i + 1,
        t.phase,
        t.start && t.start + " – " + t.end,
        label(t),
        t.bpm && t.bpm + " BPM",
        t.key,
        t.energy != null && t.energy + "%",
        t.hint,
      ]
        .filter(Boolean)
        .join(" · "),
    )
    .join("\n");
}
function escapeCell(v) {
  const s = String(v ?? "");
  return '"' + (/^[=+@-]/.test(s) ? "'" : "") + s.replaceAll('"', '""') + '"';
}
export function csv(rows) {
  const fields = [
    "title",
    "artist",
    "remix",
    "bpm",
    "key",
    "energy",
    "path",
    "phase",
    "start",
    "end",
    "play",
    "hint",
  ];
  return (
    "\ufeff" +
    fields.join(",") +
    "\r\n" +
    rows.map((r) => fields.map((k) => escapeCell(r[k])).join(",")).join("\r\n")
  );
}
function location(path) {
  if (/^file:\/\//i.test(path)) return path;
  const local = path.replaceAll("\\", "/");
  if (!/^(?:[A-Za-z]:\/|\/)/.test(local))
    throw new Error(
      "Add absolute local paths to every track before exporting.",
    );
  return (
    "file://localhost/" +
    local
      .replace(/^\//, "")
      .split("/")
      .map((s) => encodeURIComponent(s).replace("%3A", ":"))
      .join("/")
  );
}
export function m3u(rows) {
  return [
    "#EXTM3U",
    ...rows.flatMap((t) => ["#EXTINF:-1," + label(t), location(t.path)]),
  ].join("\n");
}
export function rekordbox(rows, count) {
  const doc = document.implementation.createDocument(null, "DJ_PLAYLISTS");
  const root = doc.documentElement;
  root.setAttribute("Version", "1.0.0");
  function node(parent, tag, attrs) {
    const el = doc.createElement(tag);
    for (const [k, v] of Object.entries(attrs))
      if (v != null) el.setAttribute(k, v);
    parent.appendChild(el);
    return el;
  }
  node(root, "PRODUCT", {
    Name: "AI DJ Set Builder",
    Version: "1.0",
    Company: "DJ Set Builder",
  });
  const collection = node(root, "COLLECTION", { Entries: rows.length });
  rows.forEach((t, i) =>
    node(collection, "TRACK", {
      TrackID: i + 1,
      Name: t.title,
      Artist: t.artist,
      Remixer: t.remix,
      AverageBpm: t.bpm,
      Tonality: t.key,
      Location: location(t.path),
    }),
  );
  const folders = node(node(root, "PLAYLISTS", {}), "NODE", {
    Type: 0,
    Name: "ROOT",
    Count: rows.length > count ? 2 : 1,
  });
  for (const [name, start, end] of [
    ["Performance", 0, count],
    ["Reserves", count, rows.length],
  ]) {
    if (start === end) continue;
    const list = node(folders, "NODE", {
      Name: name,
      Type: 1,
      KeyType: 0,
      Entries: end - start,
    });
    for (let i = start; i < end; i++) node(list, "TRACK", { Key: i + 1 });
  }
  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    new XMLSerializer().serializeToString(doc)
  );
}
export function download(data, name) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([data], { type: "application/octet-stream" }),
  );
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
