import api from "./api";
export async function readCatalogue(file) {
  if (!file || file.size > 4000000)
    throw new Error("Select a CSV or XML file up to 4 MB.");
  const text = await file.text();
  if (!file.name.toLowerCase().endsWith(".xml"))
    return api.post("/sets/import/csv", { csv: text });
  if (/<!DOCTYPE/i.test(text))
    throw new Error("Use a plain Rekordbox XML export.");
  const doc = new DOMParser().parseFromString(text, "application/xml");
  const tracks = [...doc.querySelectorAll("COLLECTION > TRACK")]
    .map((el) => {
      const get = (k) => el.getAttribute(k) || "";
      return {
        title: get("Name"),
        artist: get("Artist"),
        remix: get("Remixer"),
        path: get("Location"),
        key: get("Tonality"),
        bpm: Number(get("AverageBpm")) || null,
      };
    })
    .filter((t) => t.title && t.artist);
  if (
    doc.querySelector("parsererror") ||
    !tracks.length ||
    tracks.length > 2000
  )
    throw new Error(
      "Use Rekordbox XML containing 1 to 2,000 tracks with title and artist.",
    );
  return tracks;
}
