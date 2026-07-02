import {

    Card,
    CardContent,
    Typography,
    Grid,
    Button

} from "@mui/material";

import { useNavigate } from "react-router-dom";

export default function QuickActions() {

    const navigate = useNavigate();

    return (

        <Card
            sx={{
                borderRadius: 4,
                mb: 4
            }}
        >

            <CardContent>

                <Typography
                    variant="h5"
                    fontWeight="bold"
                    mb={3}
                >

                    ⚡ Quick Actions

                </Typography>

                <Grid
                    container
                    spacing={2}
                >

                    <Grid item>

                        <Button
                            variant="contained"
                            onClick={() => navigate("/create-set")}
                        >

                            Create AI Set

                        </Button>

                    </Grid>

                    <Grid item>

                        <Button
                            variant="outlined"
                            onClick={() => navigate("/library")}
                        >

                            My Library

                        </Button>

                    </Grid>

                </Grid>

            </CardContent>

        </Card>

    );

}