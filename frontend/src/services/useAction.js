import { useState } from "react";
import { useRevalidator } from "react-router-dom";
export default function useAction() {
  const [busy, setBusy] = useState(false),
    [message, set] = useState("");
  const revalidator = useRevalidator();
  async function run(fn, success = "Saved", refresh = true) {
    if (busy) return;
    setBusy(true);
    set("");
    try {
      await fn();
      set(success);
      if (refresh) await revalidator.revalidate();
    } catch (err) {
      set(err.message);
    } finally {
      setBusy(false);
    }
  }
  return { run, busy, message: busy ? "Working…" : message };
}
