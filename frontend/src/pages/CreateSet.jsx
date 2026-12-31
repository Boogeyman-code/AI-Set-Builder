import { useState } from "react";
import { Link, useNavigate, useLoaderData } from "react-router-dom";
import { Alert } from "@mui/material";
import AISetForm from "../components/forms/AISetForm";
import GlassCard from "../components/cards/GlassCard";
import api from "../services/api";
export default function CreateSet() {
  const navigate = useNavigate(),
    data = useLoaderData();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function generate(form) {
    setBusy(true);
    setError("");
    try {
      const result = await api.post("/sets/generate-and-save", form);
      await navigate("/library/" + result.set_id);
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }
  if (!data.available)
    return (
      <>
        <h1>No generations remaining</h1>
        <p>
          Your saved sets are still available. Deleting a set does not restore a
          generation.
        </p>
        <Link to="/library">Open library</Link>
      </>
    );
  return (
    <div className="narrow">
      <GlassCard>
        <AISetForm loading={busy} onGenerate={generate} />
        {error && <Alert severity="error">{error}</Alert>}
      </GlassCard>
    </div>
  );
}
