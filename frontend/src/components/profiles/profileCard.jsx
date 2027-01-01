import {
    Avatar,
    Box,
    Card,
    CardContent,
    Typography,
    Divider,
    Chip,
    Stack
} from "@mui/material";

import PersonIcon
    from "@mui/icons-material/Person";

import WorkspacePremiumIcon
    from "@mui/icons-material/WorkspacePremium";


export default function ProfileCard({
    profile,
    subscription
}) {

    if (
        !profile ||
        !subscription
    ) {
        return null;
    }


    const isPro =
        subscription.plan === "Pro Monthly" ||
        subscription.plan === "Pro Yearly";


    return (

        <Card
            sx={{
                borderRadius: 4,
                boxShadow: 5,
                height: "100%"
            }}
        >

            <CardContent
                sx={{
                    p: 4
                }}
            >

                <Box
                    sx={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center"
                    }}
                >

                    <Avatar
                        sx={{
                            width: 110,
                            height: 110,
                            fontSize: 42,

                            bgcolor: isPro
                                ? "#F59E0B"
                                : "#7C3AED"
                        }}
                    >

                        {
                            isPro
                                ? (
                                    <WorkspacePremiumIcon
                                        fontSize="large"
                                    />
                                )
                                : (
                                    <PersonIcon
                                        fontSize="large"
                                    />
                                )
                        }

                    </Avatar>


                    <Typography
                        variant="h5"
                        mt={2}
                        fontWeight="bold"
                    >
                        {profile.name}
                    </Typography>


                    <Typography
                        color="text.secondary"
                    >
                        {profile.email}
                    </Typography>


                    <Chip
                        label={
                            subscription.plan
                        }
                        color={
                            isPro
                                ? "warning"
                                : "success"
                        }
                        sx={{
                            mt: 2,
                            fontWeight: "bold"
                        }}
                    />


                    <Chip
                        label={
                            subscription.status
                        }
                        variant="outlined"
                        color={
                            subscription.status ===
                            "Active"
                                ? "success"
                                : "error"
                        }
                        sx={{
                            mt: 1
                        }}
                    />

                </Box>


                <Divider
                    sx={{
                        my: 3
                    }}
                />


                <Stack spacing={2}>

                    <Typography>
                        <b>User ID:</b>{" "}
                        {profile.id}
                    </Typography>


                    <Typography>
                        <b>Name:</b>{" "}
                        {profile.name}
                    </Typography>


                    <Typography>
                        <b>Email:</b>{" "}
                        {profile.email}
                    </Typography>


                    <Typography>
                        <b>Account Plan:</b>{" "}
                        {subscription.plan}
                    </Typography>


                    <Typography>
                        <b>Status:</b>{" "}
                        {subscription.status}
                    </Typography>


                    {
                        subscription.limit_type ===
                        "unlimited"
                            ? (

                                <Typography>
                                    <b>AI Sets:</b>{" "}
                                    Unlimited
                                </Typography>

                            )
                            : (

                                <Typography>
                                    <b>Lifetime Usage:</b>{" "}
                                    {
                                        subscription.used
                                    } / {
                                        subscription.limit
                                    }
                                </Typography>

                            )
                    }

                </Stack>

            </CardContent>

        </Card>

    );
}