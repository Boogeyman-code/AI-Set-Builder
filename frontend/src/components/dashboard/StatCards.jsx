import { Grid, Card, CardContent, Typography } from "@mui/material";

const stats = [

    {
        title: "AI Sets",
        key: "total_sets",
        color: "#2563EB"
    },

    {
        title: "Saved",
        key: "saved_sets",
        color: "#10B981"
    },

    {
        title: "Subscription",
        key: "subscription",
        color: "#7C3AED"
    },

    {
        title: "Today's Usage",
        key: "ai_usage_today",
        color: "#F59E0B"
    }

];

export default function StatsCards({ dashboard }) {

    return (

        <Grid container spacing={3} mb={4}>

            {

                stats.map((item) => (

                    <Grid
                        item
                        xs={12}
                        sm={6}
                        lg={3}
                        key={item.title}
                    >

                        <Card
                            sx={{
                                borderRadius: 4,
                                boxShadow: 5
                            }}
                        >

                            <CardContent>

                                <Typography
                                    color="text.secondary"
                                    gutterBottom
                                >

                                    {item.title}

                                </Typography>

                                <Typography
                                    variant="h3"
                                    fontWeight="bold"
                                    sx={{
                                        color: item.color
                                    }}
                                >

                                    {dashboard[item.key]}

                                </Typography>

                            </CardContent>

                        </Card>

                    </Grid>

                ))

            }

        </Grid>

    );

}