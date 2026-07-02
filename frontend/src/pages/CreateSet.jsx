import { useState } from "react";

import {
    Typography,
    Grid,
    Box,
    Snackbar,
    Alert
} from "@mui/material";

import DashboardLayout from "../layouts/DashboardLayout";

import GlassCard from "../components/cards/GlassCard";
import AISetForm from "../components/forms/AISetForm";
import AISetPreview from "../components/preview/AISetPreview";

import axios from "axios";

export default function CreateSet() {

    const [loading, setLoading] = useState(false);

    const [generatedSet, setGeneratedSet] = useState("");

    const [successOpen, setSuccessOpen] = useState(false);

    const [errorOpen, setErrorOpen] = useState(false);

    const handleGenerate = async (formData) => {

        try {

            setLoading(true);

            const token = localStorage.getItem("token");
            const user = JSON.parse(localStorage.getItem("user"));

            const payload = {

                user_id: user.id,

                event_type: formData.event_type,

                genre: formData.genre,

                duration: formData.duration,

                crowd_type: formData.crowd_type

            };

            const response = await axios.post(

                "http://127.0.0.1:8001/sets/generate-and-save",

                payload,

                {

                    headers: {

                        Authorization: `Bearer ${token}`

                    }

                }

            );

            setGeneratedSet(response.data.generated_set);

            setSuccessOpen(true);

        }

        catch (error) {

            console.log(error);

            setErrorOpen(true);

        }

        finally {

            setLoading(false);

        }

    };

    return (

        <DashboardLayout>

            <Box mb={5}>

                <Typography

                    variant="h3"

                    fontWeight="bold"

                >

                    🎧 AI DJ Studio

                </Typography>

                <Typography

                    color="text.secondary"

                    mt={1}

                >

                    Create professional AI-powered DJ sets for any event in seconds.

                </Typography>

            </Box>

            <Grid

                container

                spacing={4}

            >

                <Grid

                    item

                    xs={12}

                    lg={5}

                >

                    <GlassCard>

                        <AISetForm

                            onGenerate={handleGenerate}

                            loading={loading}

                        />

                    </GlassCard>

                </Grid>

                <Grid

                    item

                    xs={12}

                    lg={7}

                >

                    <GlassCard>

                        <Box

                            sx={{

                                minHeight: 760,

                                display: "flex",

                                flexDirection: "column"

                            }}

                        >

                            <AISetPreview

                                loading={loading}

                                generatedSet={generatedSet}

                            />

                        </Box>

                    </GlassCard>

                </Grid>

            </Grid>

            {/* Success Snackbar */}

            <Snackbar

                open={successOpen}

                autoHideDuration={3000}

                onClose={() => setSuccessOpen(false)}

                anchorOrigin={{

                    vertical: "top",

                    horizontal: "right"

                }}

            >

                <Alert

                    severity="success"

                    variant="filled"

                >

                    ✅ AI DJ Set Generated Successfully

                </Alert>

            </Snackbar>

            {/* Error Snackbar */}

            <Snackbar

                open={errorOpen}

                autoHideDuration={4000}

                onClose={() => setErrorOpen(false)}

                anchorOrigin={{

                    vertical: "top",

                    horizontal: "right"

                }}

            >

                <Alert

                    severity="error"

                    variant="filled"

                >

                    Unable to generate AI Set. Please check whether Ollama is running.

                </Alert>

            </Snackbar>

        </DashboardLayout>

    );

}