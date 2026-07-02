import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Box, Paper, Typography, TextField, Button, Alert } from "@mui/material";
import { loginUser, getCurrentUser } from "../services/authService";

export default function Login() {

    const navigate = useNavigate();
    const [formData, setFormData] = useState({ email: "", password: "" });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            setError("");
            const response = await loginUser(formData);
            localStorage.setItem("token", response.access_token);
            const user = await getCurrentUser(response.access_token);
            localStorage.setItem("user", JSON.stringify(user));
            navigate("/dashboard");
        } catch (err) {
            setError(err.response?.data?.detail || "Invalid Email or Password");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh" }}>
            <Paper elevation={5} sx={{ width: 420, p: 5, borderRadius: 4 }}>

                <Typography variant="h4" fontWeight="bold" sx={{ textAlign: "center" }} mb={4}>
                    🎧 AI DJ Set Builder
                </Typography>

                {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

                <form onSubmit={handleSubmit}>
                    <TextField
                        fullWidth margin="normal" label="Email"
                        name="email" value={formData.email} onChange={handleChange}
                    />
                    <TextField
                        fullWidth margin="normal" type="password" label="Password"
                        name="password" value={formData.password} onChange={handleChange}
                    />
                    <Button fullWidth variant="contained" type="submit"
                        sx={{ mt: 3, py: 1.5 }} disabled={loading}
                    >
                        {loading ? "Signing In..." : "Login"}
                    </Button>
                </form>

                <Typography mt={3} sx={{ textAlign: "center" }}>
                    Don't have an account? {" "}
                    <Link to="/register">Register</Link>
                </Typography>

            </Paper>
        </Box>
    );
}
