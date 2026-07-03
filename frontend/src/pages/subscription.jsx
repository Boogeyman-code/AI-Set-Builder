import {
    useEffect,
    useMemo,
    useState
} from "react";

import {
    Alert,
    Box,
    CircularProgress,
    ToggleButton,
    ToggleButtonGroup,
    Typography
} from "@mui/material";

import DashboardLayout from "../layouts/DashboardLayout";

import PlanCard
    from "../components/subscription/PlanCard";

import FeatureTable
    from "../components/subscription/FeatureTable";

import {
    getPlans
} from "../services/subscriptionService";


export default function Subscription() {

    const [plans, setPlans] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [billing, setBilling] = useState("monthly");


    useEffect(() => {

        loadPlans();

    }, []);


    const loadPlans = async () => {

        try {

            setLoading(true);

            setError("");

            const data = await getPlans();

            if (!Array.isArray(data)) {

                throw new Error(
                    "Invalid plans response"
                );

            }

            setPlans(data);

        }

        catch (error) {

            console.error(
                "Failed to load subscription plans:",
                error
            );

            setError(
                "Unable to load subscription plans. Please check the backend API."
            );

        }

        finally {

            setLoading(false);

        }

    };


    const visiblePlans = useMemo(() => {

        return plans.filter((plan) => {

            return (

                plan.billing_cycle === "free" ||

                plan.billing_cycle === billing

            );

        });

    }, [plans, billing]);


    const handleBillingChange = (
        event,
        newBilling
    ) => {

        if (newBilling !== null) {

            setBilling(newBilling);

        }

    };


    if (loading) {

        return (

            <DashboardLayout>

                <Box
                    sx={{
                        minHeight: 400,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 2
                    }}
                >

                    <CircularProgress />

                    <Typography
                        color="text.secondary"
                    >

                        Loading subscription plans...

                    </Typography>

                </Box>

            </DashboardLayout>

        );

    }


    return (

        <DashboardLayout>

            <Box
                sx={{
                    mb: 5
                }}
            >

                <Typography
                    variant="h3"
                    fontWeight="bold"
                >

                    💳 Pricing Plans

                </Typography>


                <Typography
                    color="text.secondary"
                    mt={1}
                >

                    Start free and upgrade when you need unlimited AI DJ sets.

                </Typography>

            </Box>


            {error && (

                <Alert
                    severity="error"
                    sx={{
                        mb: 4
                    }}
                >

                    {error}

                </Alert>

            )}


            {!error && (

                <>

                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "center",
                            mb: 5
                        }}
                    >

                        <ToggleButtonGroup
                            value={billing}
                            exclusive
                            onChange={handleBillingChange}
                            aria-label="billing cycle"
                        >

                            <ToggleButton
                                value="monthly"
                                sx={{
                                    px: 4
                                }}
                            >

                                Monthly

                            </ToggleButton>


                            <ToggleButton
                                value="yearly"
                                sx={{
                                    px: 4
                                }}
                            >

                                Yearly — Save ₹1,589

                            </ToggleButton>

                        </ToggleButtonGroup>

                    </Box>


                    {visiblePlans.length === 0 ? (

                        <Alert severity="warning">

                            No subscription plans are currently available.

                        </Alert>

                    ) : (

                        <Box
                            sx={{
                                display: "grid",

                                gridTemplateColumns: {
                                    xs: "1fr",
                                    lg: "repeat(2, minmax(0, 1fr))"
                                },

                                gap: 4,

                                alignItems: "stretch"
                            }}
                        >

                            {visiblePlans.map((plan) => (

                                <PlanCard
                                    key={plan.id}
                                    plan={plan}
                                    selectedBilling={billing}
                                />

                            ))}

                        </Box>

                    )}


                    <FeatureTable />

                </>

            )}

        </DashboardLayout>

    );

}