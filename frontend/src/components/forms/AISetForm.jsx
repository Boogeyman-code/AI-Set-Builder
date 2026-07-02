import { useState } from "react";

import {
    Box,
    TextField,
    MenuItem,
    Typography,
    Slider,
    Divider
} from "@mui/material";

import GradientButton from "../buttons/GradientButton";

export default function AISetForm({ onGenerate, loading }) {

    const [formData, setFormData] = useState({

        event_type: "",
        genre: "",
        duration: "",
        crowd_type: "",
        mood: "",
        energy: 70,
        notes: ""

    });

    const handleChange = (e) => {

        setFormData({

            ...formData,

            [e.target.name]: e.target.value

        });

    };

    const isFormValid =

        formData.event_type &&
        formData.genre &&
        formData.duration &&
        formData.crowd_type;

    return (

        <Box>

            <Typography
                variant="h5"
                fontWeight="bold"
                mb={1}
            >

                🎧 AI DJ Set Builder

            </Typography>

            <Typography
                color="text.secondary"
                mb={3}
            >

                Configure your event and let AI build a professional DJ set.

            </Typography>

            <Divider sx={{ mb: 3 }} />

            {/* Event Type */}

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

                <MenuItem value="6 Hours">6 Hours</MenuItem>

                <MenuItem value="All Night">All Night</MenuItem>

            </TextField>

            {/* Crowd */}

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

            <Typography
                mt={3}
                fontWeight="bold"
            >

                ⚡ Energy Level : {formData.energy}%

            </Typography>

            <Slider

                value={formData.energy}

                onChange={(e, value) =>

                    setFormData({

                        ...formData,

                        energy: value

                    })

                }

                min={0}

                max={100}

                step={5}

                valueLabelDisplay="auto"

            />

            {/* Notes */}

            <TextField
                multiline
                rows={4}
                fullWidth
                margin="normal"
                name="notes"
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

                    borderRadius: 3

                }}

                disabled={!isFormValid || loading}

                onClick={() => onGenerate(formData)}

            >

                {

                    loading

                        ?

                        "🤖 Building Your DJ Set..."

                        :

                        "🚀 Generate AI DJ Set"

                }

            </GradientButton>

        </Box>

    );

}