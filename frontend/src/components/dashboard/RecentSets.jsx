import {

    Card,
    CardContent,
    Typography,
    Divider,
    Box

} from "@mui/material";

export default function RecentSets({ recentSets }) {

    return (

        <Card
            sx={{
                borderRadius: 4
            }}
        >

            <CardContent>

                <Typography
                    variant="h5"
                    fontWeight="bold"
                    mb={2}
                >

                    🎵 Recent AI Sets

                </Typography>

                <Divider sx={{ mb: 2 }} />

                {

                    recentSets.length === 0 ?

                        (

                            <Typography>

                                No AI Sets Yet

                            </Typography>

                        )

                        :

                        recentSets.map((set) => (

                            <Box
                                key={set.id}
                                sx={{
                                    mb: 3,
                                    p: 2,
                                    border: "1px solid #ddd",
                                    borderRadius: 3
                                }}
                            >

                                <Typography
                                    fontWeight="bold"
                                    variant="h6"
                                >

                                    {set.event_type}

                                </Typography>

                                <Typography>

                                    Genre : {set.genre}

                                </Typography>

                                <Typography>

                                    Duration : {set.duration}

                                </Typography>

                            </Box>

                        ))

                }

            </CardContent>

        </Card>

    );

}