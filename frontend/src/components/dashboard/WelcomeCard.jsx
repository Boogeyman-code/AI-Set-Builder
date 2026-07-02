import { Card, CardContent, Typography, Button, Box } from "@mui/material";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutlined";
import { useNavigate } from "react-router-dom";

export default function WelcomeCard() {

    const navigate = useNavigate();

    return (

        <Card
            sx={{
                mb: 4,
                borderRadius: 4,
                background:
                    "linear-gradient(135deg,#5B21B6,#7C3AED,#2563EB)",
                color: "#fff",
                overflow: "hidden",
                boxShadow: 8
            }}
        >

            <CardContent
                sx={{
                    p: 5
                }}
            >

                <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                    flexWrap="wrap"
                >

                    <Box>

                        <Typography
                            variant="h3"
                            fontWeight="bold"
                            gutterBottom
                        >

                            👋 Welcome Back

                        </Typography>

                        <Typography
                            variant="h6"
                            sx={{
                                opacity: .9,
                                maxWidth: 650
                            }}
                        >

                            Create intelligent AI-powered DJ Sets,
                            organize your music library and prepare
                            professional performances in minutes.

                        </Typography>

                        <Button
                            variant="contained"
                            size="large"
                            startIcon={<AddCircleOutlineIcon />}
                            sx={{
                                mt: 4,
                                borderRadius: 3,
                                background: "#fff",
                                color: "#5B21B6",
                                fontWeight: "bold",
                                px: 4,
                                "&:hover": {
                                    background: "#F3F4F6"
                                }
                            }}
                            onClick={() => navigate("/create-set")}
                        >

                            Create AI Set

                        </Button>

                    </Box>

                    <AutoAwesomeIcon
                        sx={{
                            fontSize: 120,
                            opacity: .25
                        }}
                    />

                </Box>

            </CardContent>

        </Card>

    );

}