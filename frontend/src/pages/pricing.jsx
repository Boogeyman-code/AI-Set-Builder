import { Typography } from "@mui/material";

import DashboardLayout from "../layouts/DashboardLayout";

export default function Pricing() {
    return (
        <DashboardLayout>
            <Typography variant="h3" fontWeight="bold" mb={4}>
                Pricing Plans
            </Typography>
            <Typography>
                Choose a plan to get access to premium AI set generation features.
            </Typography>
        </DashboardLayout>
    );
}
