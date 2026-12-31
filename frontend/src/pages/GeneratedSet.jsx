import { useState } from "react";
import { useLoaderData, useNavigate, Link } from "react-router-dom";
import { Button } from "@mui/material";
import api from "../services/api";
export default function GeneratedSet() {
  const s = useLoaderData(),
    navigate = useNavigate(),
    [message, setMessage] = useState("");
  async function remove() {
    if (
      !confirm(
        "Delete this set permanently? This will not restore your allowance.",
      )
    )
      return;
    try {
      await api.delete("/sets/" + s.id);
      navigate("/library", { replace: true });
    } catch (e) {
      setMessage(e.message);
    }
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(s.generated_set);
      setMessage("Copied");
    } catch {
      setMessage("Select the text below to copy manually.");
    }
  }
  return (
    <>
      <Link to="/library">← My library</Link>
      <h1>
        {s.event_type} · {s.genre}
      </h1>
      <p>
        {s.duration} · {s.crowd_type}
      </p>
      <div className="row">
        <Button color="secondary" onClick={copy}>
          Copy
        </Button>
        <a
          download={"DJ-set-" + s.id + ".txt"}
          href={
            "data:text/plain;charset=utf-8," +
            encodeURIComponent(s.generated_set)
          }
        >
          Download TXT
        </a>
        <Button color="error" onClick={remove}>
          Delete
        </Button>
      </div>
      <p role="status">{message}</p>
      <pre>{s.generated_set}</pre>
    </>
  );
}
