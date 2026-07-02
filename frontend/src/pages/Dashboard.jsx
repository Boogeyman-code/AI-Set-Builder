import { useEffect, useState } from "react";

import DashboardLayout from "../layouts/DashboardLayout";

import { getDashboard } from "../services/dashboardService";

import WelcomeCard from "../components/dashboard/WelcomeCard";
import StatsCards from "../components/dashboard/StatCards";
import QuickActions from "../components/dashboard/QuickActions";
import RecentSets from "../components/dashboard/RecentSets";

import {
    Typography,
    CircularProgress,
    Box
} from "@mui/material";

export default function Dashboard() {

    const [dashboard, setDashboard] = useState(null);

    const [loading, setLoading] = useState(true);

    useEffect(() => {

        loadDashboard();

    }, []);

    const loadDashboard = async () => {

        try {

            const data = await getDashboard();

            setDashboard(data);

        }

        catch (error) {

            console.log(error);

        }

        finally {

            setLoading(false);

        }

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

                🎧 Dashboard

            </Typography>

            <WelcomeCard />

            <StatsCards dashboard={dashboard} />

            <QuickActions />

            <RecentSets
                recentSets={dashboard.recent_sets}
            />

        </DashboardLayout>

    );

}