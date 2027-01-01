import {
    Box,
    Card,
    CardContent,
    LinearProgress,
    Typography
} from "@mui/material";

import WorkspacePremiumIcon
    from "@mui/icons-material/WorkspacePremium";

import AutoAwesomeIcon
    from "@mui/icons-material/AutoAwesome";

import CheckCircleIcon
    from "@mui/icons-material/CheckCircle";

import TrendingUpIcon
    from "@mui/icons-material/TrendingUp";


export default function ProfileStats({
    subscription
}) {

    if (!subscription) {
        return null;
    }


    const isUnlimited =
        subscription.limit_type ===
        "unlimited";


    const usagePercentage =
        !isUnlimited &&
        subscription.limit > 0

            ? Math.min(
                100,
                (
                    subscription.used /
                    subscription.limit
                ) * 100
            )

            : 0;


    const cards = [

        {
            title: "Current Plan",

            value:
                subscription.plan,

            icon:
                <WorkspacePremiumIcon
                    sx={{
                        fontSize: 34
                    }}
                />
        },

        {
            title: "AI Set Usage",

            value: isUnlimited
                ? "Unlimited"
                : `${subscription.used} / ${subscription.limit}`,

            icon:
                <AutoAwesomeIcon
                    sx={{
                        fontSize: 34
                    }}
                />
        },

        {
            title: "Remaining",

            value: isUnlimited
                ? "Unlimited"
                : subscription.remaining,

            icon:
                <TrendingUpIcon
                    sx={{
                        fontSize: 34
                    }}
                />
        },

        {
            title: "Status",

            value:
                subscription.status,

            icon:
                <CheckCircleIcon
                    sx={{
                        fontSize: 34
                    }}
                />
        }

    ];


    return (

        <>

            <Box
                sx={{
                    display: "grid",

                    gridTemplateColumns: {
                        xs: "1fr",
                        sm:
                            "repeat(2, minmax(0, 1fr))",
                        xl:
                            "repeat(4, minmax(0, 1fr))"
                    },

                    gap: 3
                }}
            >

                {cards.map((card) => (

                    <Card
                        key={card.title}
                        sx={{
                            borderRadius: 4,
                            boxShadow: 4,
                            height: "100%"
                        }}
                    >

                        <CardContent
                            sx={{
                                p: 3
                            }}
                        >

                            <Box
                                sx={{
                                    display: "flex",
                                    justifyContent:
                                        "space-between",
                                    alignItems:
                                        "center",
                                    gap: 2
                                }}
                            >

                                <Box>

                                    <Typography
                                        color="text.secondary"
                                        mb={1}
                                    >
                                        {card.title}
                                    </Typography>

                                    <Typography
                                        variant="h5"
                                        fontWeight="bold"
                                    >
                                        {card.value}
                                    </Typography>

                                </Box>


                                <Box
                                    sx={{
                                        color:
                                            "primary.main"
                                    }}
                                >
                                    {card.icon}
                                </Box>

                            </Box>

                        </CardContent>

                    </Card>

                ))}

            </Box>


            {!isUnlimited && (

                <Box
                    sx={{
                        mt: 3,
                        p: 3,
                        borderRadius: 4,
                        bgcolor:
                            "background.paper",
                        boxShadow: 3
                    }}
                >

                    <Box
                        sx={{
                            display: "flex",
                            justifyContent:
                                "space-between",
                            mb: 1
                        }}
                    >

                        <Typography
                            fontWeight="bold"
                        >
                            Lifetime Free Usage
                        </Typography>


                        <Typography
                            fontWeight="bold"
                        >
                            {
                                subscription.used
                            } / {
                                subscription.limit
                            }
                        </Typography>

                    </Box>


                    <LinearProgress
                        variant="determinate"
                        value={
                            usagePercentage
                        }
                        sx={{
                            height: 10,
                            borderRadius: 5
                        }}
                    />


                    <Typography
                        color="text.secondary"
                        mt={1}
                    >
                        {
                            subscription.remaining
                        } free AI set remaining
                    </Typography>

                </Box>

            )}

        </>

    );
}