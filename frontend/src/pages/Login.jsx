import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Alert,
} from "@mui/material";
import api from "../services/api";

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
      const response = await api.post("/auth/login", formData);
      sessionStorage.setItem("token", response.access_token);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Invalid Email or Password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
      }}
    >
      <Paper
        elevation={5}
        sx={{ width: "min(420px,94vw)", p: 5, borderRadius: 4 }}
      >
        <Typography
          variant="h4"
          fontWeight="bold"
          sx={{ textAlign: "center" }}
          mb={4}
        >
          🎧 AI DJ Set Builder
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth
            margin="normal"
            label="Email"
            name="email"
            value={formData.email}
            onChange={handleChange}
          />
          <TextField
            fullWidth
            margin="normal"
            type="password"
            label="Password"
            name="password"
            value={formData.password}
            onChange={handleChange}
          />
          <Button
            fullWidth
            variant="contained"
            type="submit"
            sx={{ mt: 3, py: 1.5 }}
            disabled={loading}
          >
            {loading ? "Signing In..." : "Login"}
          </Button>
        </form>
        <p>
          <Link to="/access?mode=reset">Forgot password?</Link> ·{" "}
          <Link to="/access">Resend verification</Link>
        </p>

        <Typography mt={3} sx={{ textAlign: "center" }}>
          Don't have an account? <Link to="/register">Register</Link>
        </Typography>
      </Paper>
    </Box>
  );
}
