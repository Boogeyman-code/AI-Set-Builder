import api from "../../services/api";
import { readCatalogue } from "../../services/catalogue";
import { useLocation } from "react-router-dom";
import { useState } from "react";

import {
  Box,
  TextField,
  MenuItem,
  Typography,
  Slider,
  Divider,
} from "@mui/material";

import GradientButton from "../buttons/GradientButton";

export default function AISetForm({ onGenerate, loading, account }) {
  const crate = useLocation().state?.tracks || [];
  const [formData, setFormData] = useState({
    event_type: "",
    genre: "",
    duration: "",
    crowd_type: "",
    mood: "",
    energy: 70,
    notes: "",
    style: "Standard",
    rate: 25,
    reserves: account.usage.plan !== "Free",
    source: !crate.length && account.available ? "ollama" : "catalogue",
    tracks: crate,
    ...account.preferences,
  });

  const [notice, notify] = useState("");
  async function remember() {
    const { genre, event_type, crowd_type, mood, energy, style, duration } =
      formData;
    try {
      await api.put("/users/preferences", {
        genre,
        event_type,
        crowd_type,
        mood,
        energy,
        style,
        duration,
        rate,
      });
      notify("Defaults saved for your next set.");
    } catch (e) {
      notify(e.message);
    }
  }
  const handleChange = (e) => {
    setFormData({
      ...formData,

      [e.target.name]: e.target.value,
    });
  };

  const [importError, setImportError] = useState("");
  const [reading, setReading] = useState(false);
  const rates = { Standard: 25, Club: 30, Festival: 35, Quick: 40, Rapid: 50 };
  const rate = rates[formData.style] ?? Number(formData.rate);
  const minutes =
    formData.duration === "30 Minutes"
      ? 30
      : parseInt(formData.duration) * 60 || 0;
  const count = Math.ceil((minutes * rate) / 60);
  const backup = formData.reserves ? Math.ceil(count / 5) : 0;
  const imported = formData.source === "catalogue";
  async function upload(e) {
    setReading(true);
    setImportError("");
    try {
      const tracks = await readCatalogue(e.target.files[0]);
      setFormData((prev) => ({ ...prev, tracks }));
    } catch (err) {
      setImportError(err.message);
      setFormData((prev) => ({ ...prev, tracks: [] }));
    } finally {
      setReading(false);
    }
  }
  const isFormValid =
    !reading &&
    Number.isInteger(rate) &&
    rate >= 25 &&
    rate <= 60 &&
    (!imported || formData.tracks.length >= count + backup) &&
    formData.event_type &&
    formData.genre &&
    formData.duration &&
    formData.crowd_type;

  return (
    <Box>
      <Typography component="h1" variant="h5" fontWeight="bold" mb={1}>
        🎧 AI DJ Set Builder
      </Typography>

      <Typography color="text.secondary" mb={3}>
        Configure your event and let AI build a professional DJ set.
      </Typography>

      <Divider sx={{ mb: 3 }} />

      <TextField
        select
        fullWidth
        name="source"
        label="Track source"
        value={formData.source}
        onChange={handleChange}
      >
        <MenuItem value="catalogue">
          My catalogue · CSV or Rekordbox XML
        </MenuItem>
        {account.available &&
          account.providers.map((p) => (
            <MenuItem key={p} value={p}>
              {p.toUpperCase()} · AI suggestions
            </MenuItem>
          ))}
      </TextField>
      {imported ? (
        <section>
          <p>
            Import a crate matching your event and genre. Sorting uses energy,
            BPM and Camelot tags. Only track metadata and paths are saved.
          </p>
          <a
            download="crate.csv"
            href="data:text/csv,title%2Cartist%2Cremix%2Cbpm%2Ckey%2Cenergy%2Cpath%0A"
          >
            CSV template
          </a>
          <p>
            <input
              aria-label="Import tracks"
              type="file"
              accept=".csv,.xml"
              disabled={reading || loading}
              onChange={upload}
            />
          </p>
          <p role="status">
            {reading
              ? "Reading catalogue…"
              : importError || formData.tracks.length + " tracks loaded"}
          </p>
        </section>
      ) : (
        <p>
          AI metadata is estimated. Verify titles and tags before performing.
          Event details and notes go to the selected model.
        </p>
      )}

      <TextField
        select
        fullWidth
        margin="normal"
        name="event_type"
        label="Event Type"
        value={formData.event_type}
        onChange={handleChange}
      >
        <MenuItem value="Wedding">Wedding</MenuItem>

        <MenuItem value="Club Night">Club Night</MenuItem>

        <MenuItem value="Festival">Festival</MenuItem>

        <MenuItem value="Corporate">Corporate</MenuItem>

        <MenuItem value="Birthday">Birthday</MenuItem>

        <MenuItem value="Private Party">Private Party</MenuItem>
      </TextField>

      {/* Genre */}

      <TextField
        select
        fullWidth
        margin="normal"
        name="genre"
        label="Genre"
        value={formData.genre}
        onChange={handleChange}
      >
        <MenuItem value="Tollywood">Tollywood</MenuItem>

        <MenuItem value="Bollywood">Bollywood</MenuItem>

        <MenuItem value="EDM">EDM</MenuItem>

        <MenuItem value="Afro House">Afro House</MenuItem>

        <MenuItem value="Tech House">Tech House</MenuItem>

        <MenuItem value="Commercial">Commercial</MenuItem>

        {[
          "Bolly Tech",
          "Tolly Tech",
          "Bolly Afro",
          "Tolly Afro",
          "Punjabi",
          "House",
          "Techno",
          "Wedding",
          "Open Format",
        ].map((g) => (
          <MenuItem key={g} value={g}>
            {g}
          </MenuItem>
        ))}
        <MenuItem value="Hip Hop">Hip Hop</MenuItem>
      </TextField>

      {/* Duration */}

      <TextField
        select
        fullWidth
        margin="normal"
        name="duration"
        label="Duration"
        value={formData.duration}
        onChange={handleChange}
      >
        <MenuItem value="30 Minutes">30 Minutes</MenuItem>

        <MenuItem value="1 Hour">1 Hour</MenuItem>

        <MenuItem value="2 Hours">2 Hours</MenuItem>

        <MenuItem value="3 Hours">3 Hours</MenuItem>

        <MenuItem value="4 Hours">4 Hours</MenuItem>

        <MenuItem value="5 Hours">5 Hours</MenuItem>
        <MenuItem value="6 Hours">6 Hours</MenuItem>
      </TextField>

      <TextField
        select
        fullWidth
        margin="normal"
        name="style"
        label="Mixing style"
        value={formData.style}
        onChange={handleChange}
      >
        {Object.entries(rates).map(([k, v]) => (
          <MenuItem key={k} value={k}>
            {k} · {v} tracks/hour
          </MenuItem>
        ))}
        <MenuItem value="Custom">Custom</MenuItem>
      </TextField>
      {formData.style === "Custom" && (
        <TextField
          fullWidth
          name="rate"
          label="Tracks per hour (25–60)"
          type="number"
          value={formData.rate}
          onChange={handleChange}
          margin="normal"
        />
      )}
      <p>
        <label>
          <input
            type="checkbox"
            disabled={account.usage.plan === "Free"}
            checked={formData.reserves}
            onChange={(e) =>
              setFormData({ ...formData, reserves: e.target.checked })
            }
          />{" "}
          Include 20% backup tracks{" "}
          {account.usage.plan === "Free" && "· Starter or higher"}
        </label>
      </p>
      {minutes > 0 && rate >= 25 && rate <= 60 && (
        <div className="forecast">
          <strong>
            {count} main + {backup} backup
          </strong>{" "}
          · {count + backup} total
          <br />
          {Math.round((minutes * 60) / count)} seconds per track on average
        </div>
      )}

      <TextField
        select
        fullWidth
        margin="normal"
        name="crowd_type"
        label="Crowd Type"
        value={formData.crowd_type}
        onChange={handleChange}
      >
        <MenuItem value="College Crowd">College Crowd</MenuItem>

        <MenuItem value="Family">Family</MenuItem>

        <MenuItem value="Corporate">Corporate</MenuItem>

        <MenuItem value="Mixed Crowd">Mixed Crowd</MenuItem>

        <MenuItem value="Festival Crowd">Festival Crowd</MenuItem>

        <MenuItem value="VIP Party">VIP Party</MenuItem>
      </TextField>

      {/* Mood */}

      <TextField
        select
        fullWidth
        margin="normal"
        name="mood"
        label="Mood"
        value={formData.mood}
        onChange={handleChange}
      >
        <MenuItem value="High Energy">High Energy</MenuItem>

        <MenuItem value="Commercial">Commercial</MenuItem>

        <MenuItem value="Festival">Festival</MenuItem>

        <MenuItem value="Party">Party</MenuItem>

        <MenuItem value="Romantic">Romantic</MenuItem>

        <MenuItem value="Chill">Chill</MenuItem>
      </TextField>

      {/* Energy */}

      <Typography mt={3} fontWeight="bold">
        ⚡ Energy Level : {formData.energy}%
      </Typography>

      <Slider
        value={formData.energy}

        onChange={(e, value) =>
          setFormData({
            ...formData,

            energy: value,
          })
        }

        min={0}

        max={100}

        step={5}

        valueLabelDisplay="auto"
      />

      <button
        type="button"
        disabled={
          !minutes ||
          !formData.genre ||
          !formData.event_type ||
          !formData.crowd_type ||
          !Number.isInteger(rate) ||
          rate < 25 ||
          rate > 60
        }
        onClick={remember}
      >
        Save these DJ defaults
      </button>
      <p role="status">
        {notice ||
          "Save your event, crowd, genre, duration, mixing style, mood and energy for future sets."}
      </p>

      <TextField
        multiline
        rows={4}
        fullWidth
        margin="normal"
        name="notes"
        slotProps={{ htmlInput: { maxLength: 500 } }}
        label="Special Instructions"
        placeholder="Example: Include Telugu commercial hits, smooth transitions and festival energy."
        value={formData.notes}
        onChange={handleChange}
      />

      <GradientButton
        fullWidth

        sx={{
          mt: 4,

          py: 1.6,

          fontSize: "16px",

          borderRadius: 3,
        }}

        disabled={!isFormValid || loading}

        onClick={() =>
          onGenerate({
            ...formData,
            rate,
            tracks: imported ? formData.tracks : [],
          })
        }
      >
        {loading
          ? "Building your set… Keep this page open."
          : imported
            ? "Build from catalogue"
            : "Generate AI DJ Set"}
      </GradientButton>
    </Box>
  );
}
