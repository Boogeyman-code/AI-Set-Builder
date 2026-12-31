import { useState, useEffect } from "react";
import api from "../services/api";
export default function Preview({ id }) {
  const [url, set] = useState(""),
    [error, warn] = useState("");
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );
  async function play() {
    try {
      set(
        URL.createObjectURL(
          await api.get("/pool/preview/" + id, { responseType: "blob" }),
        ),
      );
    } catch (e) {
      warn(e.message);
    }
  }
  return url ? (
    <audio src={url} controls autoPlay />
  ) : (
    <>
      <button type="button" onClick={play}>
        ▶ Preview
      </button>
      {error}
    </>
  );
}
