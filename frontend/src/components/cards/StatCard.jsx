import { Typography } from "@mui/material";
import GlassCard from "./GlassCard";

export default function StatCard({

    title,

    value,

    subtitle

}) {

    return (

        <GlassCard>

            <Typography
                color="gray"
                variant="body2"
            >

                {title}

            </Typography>

            <Typography
                variant="h3"
                fontWeight="bold"
                sx={{ mt: 1 }}
            >

                {value}

            </Typography>

            <Typography
                color="#22C55E"
                sx={{ mt: 1 }}
            >

                {subtitle}

            </Typography>

        </GlassCard>

    );

}