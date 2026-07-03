import {
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    Divider,
    Typography
} from "@mui/material";

import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import WorkspacePremiumIcon from "@mui/icons-material/WorkspacePremium";


export default function PlanCard({
    plan,
    selectedBilling
}) {

    if (!plan) {
        return null;
    }


    const isFree = plan.billing_cycle === "free";

    const isMonthly = plan.billing_cycle === "monthly";

    const isYearly = plan.billing_cycle === "yearly";


    const isVisible =

        isFree ||

        (selectedBilling === "monthly" && isMonthly) ||

        (selectedBilling === "yearly" && isYearly);


    if (!isVisible) {
        return null;
    }


    const handlePlanAction = () => {

        if (isFree) {
            return;
        }

        console.log("Selected Plan:", plan);

        alert(
            `${plan.name} selected. Payment integration will be connected next.`
        );

    };


    return (

        <Card
            sx={{
                height: "100%",
                borderRadius: 5,
                position: "relative",
                overflow: "visible",

                border: plan.popular
                    ? "2px solid #8B5CF6"
                    : "1px solid rgba(255,255,255,0.08)",

                background:
                    "linear-gradient(145deg, rgba(30,41,59,0.96), rgba(15,23,42,0.96))",

                boxShadow: plan.popular
                    ? "0 20px 50px rgba(124,58,237,0.28)"
                    : "0 14px 35px rgba(0,0,0,0.25)",

                transition:
                    "transform 0.25s ease, box-shadow 0.25s ease",

                "&:hover": {
                    transform: "translateY(-6px)",
                    boxShadow:
                        "0 22px 55px rgba(0,0,0,0.38)"
                }
            }}
        >

            {plan.popular && (

                <Chip
                    label="MOST POPULAR"
                    color="secondary"
                    sx={{
                        position: "absolute",
                        top: -16,
                        left: "50%",
                        transform: "translateX(-50%)",
                        fontWeight: "bold"
                    }}
                />

            )}


            <CardContent
                sx={{
                    p: 4,
                    display: "flex",
                    flexDirection: "column",
                    height: "100%"
                }}
            >

                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "center",
                        mb: 2
                    }}
                >

                    <WorkspacePremiumIcon
                        sx={{
                            fontSize: 48,
                            color: isFree
                                ? "#94A3B8"
                                : "#8B5CF6"
                        }}
                    />

                </Box>


                <Typography
                    variant="h4"
                    fontWeight="bold"
                    sx={{
                        textAlign: "center"
                    }}
                >

                    {plan.name}

                </Typography>


                <Box
                    sx={{
                        textAlign: "center",
                        mt: 3,
                        mb: 2
                    }}
                >

                    <Typography
                        variant="h3"
                        fontWeight="bold"
                    >

                        ₹{plan.price.toLocaleString("en-IN")}

                    </Typography>


                    <Typography
                        color="text.secondary"
                    >

                        {
                            isFree
                                ? "Forever"
                                : isMonthly
                                    ? "per month"
                                    : "per year"
                        }

                    </Typography>

                </Box>


                {isYearly && (

                    <Chip
                        label="Save ₹1,589 / Year"
                        color="success"
                        sx={{
                            mx: "auto",
                            mb: 2,
                            fontWeight: "bold"
                        }}
                    />

                )}


                <Divider sx={{ my: 2 }} />


                <Box
                    sx={{
                        flexGrow: 1
                    }}
                >

                    {plan.features.map(
                        (feature, index) => (

                            <Box
                                key={`${plan.id}-${index}`}
                                sx={{
                                    display: "flex",
                                    alignItems: "flex-start",
                                    gap: 1.5,
                                    mb: 1.8
                                }}
                            >

                                <CheckCircleIcon
                                    sx={{
                                        fontSize: 20,
                                        mt: 0.2,
                                        color: "#22C55E"
                                    }}
                                />

                                <Typography>

                                    {feature}

                                </Typography>

                            </Box>

                        )
                    )}

                </Box>


                <Button
                    fullWidth
                    variant={
                        isFree
                            ? "outlined"
                            : "contained"
                    }
                    disabled={isFree}
                    onClick={handlePlanAction}
                    sx={{
                        mt: 3,
                        py: 1.5,
                        borderRadius: 3,
                        fontWeight: "bold",
                        fontSize: "1rem"
                    }}
                >

                    {
                        isFree
                            ? "Current Plan"
                            : "Upgrade Now"
                    }

                </Button>

            </CardContent>

        </Card>

    );

}