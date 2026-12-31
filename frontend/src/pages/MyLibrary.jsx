import { useState } from "react";
import { useLoaderData } from "react-router-dom";
import { TextField } from "@mui/material";
import Entries from "../components/Entries";
export default function MyLibrary() {
  const items = useLoaderData(),
    [q, setQ] = useState("");
  const filtered = items.filter((s) =>
    [s.genre, s.event_type, s.crowd_type, s.duration]
      .join(" ")
      .toLowerCase()
      .includes(q.trim().toLowerCase()),
  );
  return (
    <>
      <h1>My library</h1>
      <TextField
        fullWidth
        label="Search by event, genre, crowd or duration"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      {items.length && !filtered.length ? (
        <p>No matching sets. Try another search.</p>
      ) : (
        <Entries items={filtered} />
      )}
    </>
  );
}
