import { useEffect, useState } from "react";

import {
    Box,
    Typography,
    Grid,
    Button,
    CircularProgress
} from "@mui/material";

import LogoutIcon from "@mui/icons-material/Logout";

import DashboardLayout from "../layouts/DashboardLayout";

import ProfileCard from "../components/profiles/profileCard";
import ProfileStats from "../components/profiles/ProfileStats";

import { getProfile } from "../services/profileService";

import { logout } from "../utils/auth";

import { useNavigate } from "react-router-dom";

export default function Profile() {

    const navigate = useNavigate();

    const [profile, setProfile] = useState(null);

    const [loading, setLoading] = useState(true);

    useEffect(() => {

        loadProfile();

    }, []);

    const loadProfile = async () => {

        try {

            const data = await getProfile();

            console.log("Profile Data:", data);

            setProfile(data);

        }

        catch (error) {

            console.log(error);

        }

        finally {

            setLoading(false);

        }

    };

    const handleLogout = () => {

        logout();

        navigate("/");

    };

    if (loading) {

        return (

            <DashboardLayout>

                <Box sx={{ display: "flex", justifyContent: "center" }} mt={10}>

                    <CircularProgress />

                </Box>

            </DashboardLayout>

        );

    }

    return (

        <DashboardLayout>

            <Typography

                variant="h3"

                fontWeight="bold"

                mb={4}

            >

                👤 My Profile

            </Typography>

            <ProfileStats />

            <Box mt={5}>

                <Grid container spacing={4}>

                    <Grid item xs={12} md={5}>

                        <ProfileCard

                            profile={profile}

                        />

                    </Grid>

                    <Grid item xs={12} md={7}>

                        <Box
                            sx={{
                                p:4,
                                borderRadius:4,
                                boxShadow:4,
                                bgcolor:"background.paper"
                            }}
                        >

                            <Typography
                                variant="h5"
                                fontWeight="bold"
                                mb={3}
                            >

                                Account Information

                            </Typography>

                            <Typography mb={2}>

                                Welcome to AI DJ Set Builder.

                            </Typography>

                            <Typography mb={2}>

                                Your account is ready to create professional AI-powered DJ sets.

                            </Typography>

                            <Typography mb={4}>

                                More profile settings such as editing profile, changing password and subscription management will be available in the next module.

                            </Typography>

                            <Button

                                variant="contained"

                                color="error"

                                startIcon={<LogoutIcon />}

                                onClick={handleLogout}

                            >

                                Logout

                            </Button>

                        </Box>

                    </Grid>

                </Grid>

            </Box>

        </DashboardLayout>

    );

}