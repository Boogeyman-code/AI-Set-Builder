import { useEffect, useState } from "react";
import { Grid, Card, CardContent, Typography } from "@mui/material";
import { getMySets } from "../../services/libraryService";
import { getUser } from "../../utils/auth";

export default function ProfileStats() {

    const [totalSets, setTotalSets] = useState(0);

    useEffect(() => {
        const user = getUser();
        if (user) {
            getMySets(user.id)
                .then((sets) => setTotalSets(sets.length))
                .catch(() => {});
        }
    }, []);

    const stats = [
        { label: "Total AI Sets", value: totalSets },
        { label: "Subscription", value: "Free Plan" },
    ];

    return (
        <Grid container spacing={3} mb={4}>
            {stats.map((stat) => (
                <Grid item xs={12} sm={6} md={3} key={stat.label}>
                    <Card sx={{ borderRadius: 3, boxShadow: 3 }}>
                        <CardContent>
                            <Typography variant="h6" color="text.secondary">
                                {stat.label}
                            </Typography>
                            <Typography variant="h4" fontWeight="bold">
                                {stat.value}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
            ))}
        </Grid>
    );
}
