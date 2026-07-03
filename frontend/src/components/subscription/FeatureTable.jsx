import {
    Card,
    CardContent,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography
} from "@mui/material";


export default function FeatureTable() {

    const rows = [

        {
            feature: "AI DJ Sets",
            free: "1",
            pro: "Unlimited"
        },

        {
            feature: "Ollama",
            free: "✓",
            pro: "✓"
        },

        {
            feature: "Basic Playlist Generation",
            free: "✓",
            pro: "✓"
        },

        {
            feature: "Premium AI Models",
            free: "✕",
            pro: "✓"
        },

        {
            feature: "TXT Export",
            free: "✓",
            pro: "✓"
        },

        {
            feature: "PDF Export",
            free: "✕",
            pro: "✓"
        },

        {
            feature: "Rekordbox Export",
            free: "✕",
            pro: "✓"
        },

        {
            feature: "BPM Suggestions",
            free: "✕",
            pro: "✓"
        },

        {
            feature: "Harmonic Mixing",
            free: "✕",
            pro: "✓"
        },

        {
            feature: "Priority Support",
            free: "✕",
            pro: "✓"
        }

    ];


    return (

        <Card
            sx={{
                mt: 7,
                borderRadius: 5,
                overflow: "hidden",
                border:
                    "1px solid rgba(255,255,255,0.08)",
                background:
                    "rgba(15,23,42,0.88)"
            }}
        >

            <CardContent sx={{ p: 4 }}>

                <Typography
                    variant="h5"
                    fontWeight="bold"
                    mb={3}
                >

                    Compare Plans

                </Typography>


                <TableContainer>

                    <Table>

                        <TableHead>

                            <TableRow>

                                <TableCell
                                    sx={{
                                        fontWeight: "bold"
                                    }}
                                >
                                    Feature
                                </TableCell>

                                <TableCell
                                    align="center"
                                    sx={{
                                        fontWeight: "bold"
                                    }}
                                >
                                    Free
                                </TableCell>

                                <TableCell
                                    align="center"
                                    sx={{
                                        fontWeight: "bold"
                                    }}
                                >
                                    Pro
                                </TableCell>

                            </TableRow>

                        </TableHead>


                        <TableBody>

                            {rows.map((row) => (

                                <TableRow
                                    key={row.feature}
                                    hover
                                >

                                    <TableCell>

                                        {row.feature}

                                    </TableCell>

                                    <TableCell align="center">

                                        {row.free}

                                    </TableCell>

                                    <TableCell align="center">

                                        {row.pro}

                                    </TableCell>

                                </TableRow>

                            ))}

                        </TableBody>

                    </Table>

                </TableContainer>

            </CardContent>

        </Card>

    );

}