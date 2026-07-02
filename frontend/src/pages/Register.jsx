import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import {
    Box,
    Paper,
    Typography,
    TextField,
    Button,
    Alert
} from "@mui/material";

import { registerUser } from "../services/authService";

export default function Register() {

    const navigate = useNavigate();

    const [formData, setFormData] = useState({

        name: "",

        email: "",

        password: ""

    });

    const [error, setError] = useState("");

    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {

        setFormData({

            ...formData,

            [e.target.name]: e.target.value

        });

    };

    const handleSubmit = async (e) => {

        e.preventDefault();

        try {

            setLoading(true);

            setError("");

            await registerUser(formData);

            alert("Registration Successful");

            navigate("/");

        }

        catch (err) {

            setError(

                err.response?.data?.detail ||

                "Registration Failed"

            );

        }

        finally {

            setLoading(false);

        }

    };

    return (

        <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh" }}>

            <Paper

                elevation={5}

                sx={{

                    width:420,

                    p:5,

                    borderRadius:4

                }}

            >

                <Typography variant="h4" sx={{ textAlign: "center" }} mb={4} fontWeight="bold">

                    🎧 Create Account

                </Typography>

                {

                    error &&

                    <Alert

                        severity="error"

                        sx={{mb:2}}

                    >

                        {error}

                    </Alert>

                }

                <form onSubmit={handleSubmit}>

                    <TextField

                        fullWidth

                        label="Full Name"

                        name="name"

                        margin="normal"

                        value={formData.name}

                        onChange={handleChange}

                    />

                    <TextField

                        fullWidth

                        label="Email"

                        name="email"

                        margin="normal"

                        value={formData.email}

                        onChange={handleChange}

                    />

                    <TextField

                        fullWidth

                        type="password"

                        label="Password"

                        name="password"

                        margin="normal"

                        value={formData.password}

                        onChange={handleChange}

                    />

                    <Button

                        fullWidth

                        type="submit"

                        variant="contained"

                        sx={{

                            mt:3,

                            py:1.5

                        }}

                        disabled={loading}

                    >

                        {

                            loading ?

                            "Creating Account..."

                            :

                            "Register"

                        }

                    </Button>

                </form>

                <Typography mt={3} sx={{ textAlign: "center" }}>

                    Already have an account?

                    {" "}

                    <Link to="/">

                        Login

                    </Link>

                </Typography>

            </Paper>

        </Box>

    );

}