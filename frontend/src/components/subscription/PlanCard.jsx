import {
    useState
} from "react";

import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    CircularProgress,
    Divider,
    Snackbar,
    Typography
} from "@mui/material";

import CheckCircleIcon
    from "@mui/icons-material/CheckCircle";

import WorkspacePremiumIcon
    from "@mui/icons-material/WorkspacePremium";

import VerifiedIcon
    from "@mui/icons-material/Verified";

import {
    createPaymentOrder
} from "../../services/subscriptionService";


// =====================================================
// LOAD RAZORPAY CHECKOUT SCRIPT
// =====================================================

const loadRazorpayScript = () => {

    return new Promise((resolve) => {

        // Avoid loading script multiple times

        if (window.Razorpay) {

            resolve(true);

            return;

        }


        const existingScript =
            document.querySelector(
                'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
            );


        if (existingScript) {

            existingScript.addEventListener(
                "load",
                () => resolve(true)
            );

            existingScript.addEventListener(
                "error",
                () => resolve(false)
            );

            return;

        }


        const script =
            document.createElement("script");


        script.src =
            "https://checkout.razorpay.com/v1/checkout.js";


        script.async = true;


        script.onload = () => {

            resolve(true);

        };


        script.onerror = () => {

            resolve(false);

        };


        document.body.appendChild(
            script
        );

    });

};


export default function PlanCard({
    plan,
    currentSubscription
}) {

    const [checkoutLoading, setCheckoutLoading] =
        useState(false);


    const [errorOpen, setErrorOpen] =
        useState(false);


    const [errorMessage, setErrorMessage] =
        useState("");


    const [paymentOpen, setPaymentOpen] =
        useState(false);


    if (!plan) {

        return null;

    }


    const isCurrentPlan =
        currentSubscription?.plan ===
        plan.name;


    const isFree =
        plan.billing_cycle === "free";


    const isMonthly =
        plan.billing_cycle === "monthly";


    const isYearly =
        plan.billing_cycle === "yearly";


    // =================================================
    // HANDLE UPGRADE
    // =================================================

    const handlePlanAction = async () => {

        if (
            isCurrentPlan ||
            isFree ||
            checkoutLoading
        ) {

            return;

        }


        try {

            setCheckoutLoading(true);

            setErrorMessage("");


            // -----------------------------------------
            // 1. LOAD RAZORPAY CHECKOUT SCRIPT
            // -----------------------------------------

            const scriptLoaded =
                await loadRazorpayScript();


            if (!scriptLoaded) {

                throw new Error(
                    "Unable to load payment checkout. Please check your internet connection."
                );

            }


            // -----------------------------------------
            // 2. VALIDATE PLAN CODE
            // -----------------------------------------

            if (!plan.plan_code) {

                throw new Error(
                    "Payment plan code is missing"
                );

            }


            // -----------------------------------------
            // 3. CREATE ORDER ON BACKEND
            // -----------------------------------------

            const order =
                await createPaymentOrder(
                    plan.plan_code
                );


            // -----------------------------------------
            // 4. VALIDATE BACKEND RESPONSE
            // -----------------------------------------

            if (
                !order?.order_id ||
                !order?.key_id ||
                !order?.amount ||
                !order?.currency
            ) {

                throw new Error(
                    "Invalid payment order response"
                );

            }


            // -----------------------------------------
            // 5. RAZORPAY CHECKOUT OPTIONS
            // -----------------------------------------

            const options = {

                key:
                    order.key_id,

                amount:
                    order.amount,

                currency:
                    order.currency,

                name:
                    "AI DJ Set Builder",

                description:
                    `${order.plan_name} Subscription`,

                order_id:
                    order.order_id,


                // =====================================
                // PAYMENT SUCCESS CALLBACK
                // =====================================

                handler: function (
                    response
                ) {

                    console.log(
                        "Payment callback received:",
                        response
                    );


                    /*
                    IMPORTANT:

                    Do NOT activate Pro here.

                    Browser callback is not trusted.

                    Sprint 15 will send:

                    response.razorpay_payment_id
                    response.razorpay_order_id
                    response.razorpay_signature

                    to the backend for verification.
                    */


                    setPaymentOpen(true);

                },


                // =====================================
                // PREFILL
                // We can connect real profile data later
                // =====================================

                prefill: {

                    name: "",

                    email: "",

                    contact: ""

                },


                // =====================================
                // NOTES
                // =====================================

                notes: {

                    plan_code:
                        order.plan_code,

                    plan_name:
                        order.plan_name

                },


                // =====================================
                // CHECKOUT THEME
                // =====================================

                theme: {

                    color:
                        "#7C3AED"

                },


                // =====================================
                // MODAL SETTINGS
                // =====================================

                modal: {

                    ondismiss: function () {

                        console.log(
                            "Payment checkout closed"
                        );

                    }

                }

            };


            // -----------------------------------------
            // 6. CREATE CHECKOUT INSTANCE
            // -----------------------------------------

            const razorpay =
                new window.Razorpay(
                    options
                );


            // -----------------------------------------
            // 7. PAYMENT FAILURE EVENT
            // -----------------------------------------

            razorpay.on(
                "payment.failed",

                function (response) {

                    console.error(
                        "Payment Failed:",
                        response.error
                    );


                    setErrorMessage(
                        response.error?.description ||
                        "Payment failed. Please try again."
                    );


                    setErrorOpen(true);

                }
            );


            // -----------------------------------------
            // 8. OPEN CHECKOUT
            // -----------------------------------------

            razorpay.open();

        }

        catch (error) {

            console.error(
                "Checkout Error:",
                error
            );


            const status =
                error.response?.status;


            const detail =
                error.response?.data?.detail;


            if (status === 401) {

                setErrorMessage(
                    "Your session has expired. Please login again."
                );

            }

            else if (
                typeof detail === "string"
            ) {

                setErrorMessage(
                    detail
                );

            }

            else {

                setErrorMessage(
                    error.message ||
                    "Unable to start payment checkout."
                );

            }


            setErrorOpen(true);

        }

        finally {

            setCheckoutLoading(false);

        }

    };


    return (

        <>

            <Card
                sx={{
                    height: "100%",

                    borderRadius: 5,

                    position: "relative",

                    overflow: "visible",

                    border: isCurrentPlan
                        ? "2px solid #22C55E"
                        : plan.popular
                            ? "2px solid #8B5CF6"
                            : "1px solid rgba(255,255,255,0.08)",

                    background:
                        "linear-gradient(145deg, rgba(30,41,59,0.96), rgba(15,23,42,0.96))",

                    boxShadow: isCurrentPlan
                        ? "0 20px 50px rgba(34,197,94,0.18)"
                        : plan.popular
                            ? "0 20px 50px rgba(124,58,237,0.25)"
                            : "0 14px 35px rgba(0,0,0,0.25)",

                    transition:
                        "transform 0.25s ease, box-shadow 0.25s ease",

                    "&:hover": {

                        transform:
                            "translateY(-6px)"

                    }
                }}
            >

                {isCurrentPlan && (

                    <Chip
                        icon={
                            <VerifiedIcon />
                        }

                        label="CURRENT PLAN"

                        color="success"

                        sx={{
                            position: "absolute",
                            top: -16,
                            left: "50%",

                            transform:
                                "translateX(-50%)",

                            fontWeight: "bold",

                            zIndex: 2
                        }}
                    />

                )}


                {!isCurrentPlan &&
                    plan.popular && (

                    <Chip
                        label="MOST POPULAR"

                        color="secondary"

                        sx={{
                            position: "absolute",
                            top: -16,
                            left: "50%",

                            transform:
                                "translateX(-50%)",

                            fontWeight: "bold",

                            zIndex: 2
                        }}
                    />

                )}


                <CardContent
                    sx={{
                        p: 4,

                        display: "flex",

                        flexDirection:
                            "column",

                        height: "100%"
                    }}
                >

                    <Box
                        sx={{
                            display: "flex",

                            justifyContent:
                                "center",

                            mb: 2
                        }}
                    >

                        <WorkspacePremiumIcon
                            sx={{
                                fontSize: 48,

                                color: isCurrentPlan
                                    ? "#22C55E"
                                    : isFree
                                        ? "#94A3B8"
                                        : "#8B5CF6"
                            }}
                        />

                    </Box>


                    <Typography
                        variant="h4"

                        fontWeight="bold"

                        sx={{
                            textAlign:
                                "center"
                        }}
                    >

                        {plan.name}

                    </Typography>


                    <Box
                        sx={{
                            textAlign:
                                "center",

                            mt: 3,

                            mb: 2
                        }}
                    >

                        <Typography
                            variant="h3"

                            fontWeight="bold"
                        >

                            ₹{
                                Number(
                                    plan.price
                                ).toLocaleString(
                                    "en-IN"
                                )
                            }

                        </Typography>


                        <Typography
                            color="text.secondary"
                        >

                            {
                                isFree
                                    ? "Lifetime Free"

                                    : isMonthly
                                        ? "per month"

                                        : "per year"
                            }

                        </Typography>

                    </Box>


                    {isYearly && (

                        <Chip
                            label=
                                "Save ₹1,589 / Year"

                            color="success"

                            sx={{
                                mx: "auto",
                                mb: 2,
                                fontWeight:
                                    "bold"
                            }}
                        />

                    )}


                    {isCurrentPlan && (

                        <Box
                            sx={{
                                p: 2,

                                mb: 2,

                                borderRadius: 3,

                                textAlign:
                                    "center",

                                background:
                                    "rgba(34,197,94,0.10)",

                                border:
                                    "1px solid rgba(34,197,94,0.25)"
                            }}
                        >

                            <Typography
                                fontWeight="bold"
                            >

                                Status: {
                                    currentSubscription
                                        ?.status
                                }

                            </Typography>


                            {
                                currentSubscription
                                    ?.limit_type ===
                                "unlimited"

                                    ? (

                                        <Typography
                                            color=
                                                "success.main"

                                            mt={0.5}
                                        >

                                            Unlimited AI Sets

                                        </Typography>

                                    )

                                    : (

                                        <Typography
                                            color=
                                                "text.secondary"

                                            mt={0.5}
                                        >

                                            {
                                                currentSubscription
                                                    ?.used
                                            } / {
                                                currentSubscription
                                                    ?.limit
                                            } lifetime set used

                                        </Typography>

                                    )
                            }

                        </Box>

                    )}


                    <Divider
                        sx={{
                            my: 2
                        }}
                    />


                    <Box
                        sx={{
                            flexGrow: 1
                        }}
                    >

                        {
                            plan.features?.map(
                                (
                                    feature,
                                    index
                                ) => (

                                    <Box
                                        key={
                                            `${plan.id}-${index}`
                                        }

                                        sx={{
                                            display:
                                                "flex",

                                            alignItems:
                                                "flex-start",

                                            gap: 1.5,

                                            mb: 1.8
                                        }}
                                    >

                                        <CheckCircleIcon
                                            sx={{
                                                fontSize: 20,

                                                mt: 0.2,

                                                color:
                                                    "#22C55E"
                                            }}
                                        />


                                        <Typography>

                                            {feature}

                                        </Typography>

                                    </Box>

                                )
                            )
                        }

                    </Box>


                    <Button
                        fullWidth

                        variant={
                            isCurrentPlan
                                ? "outlined"
                                : "contained"
                        }

                        color={
                            isCurrentPlan
                                ? "success"
                                : "primary"
                        }

                        disabled={
                            isCurrentPlan ||
                            isFree ||
                            checkoutLoading
                        }

                        onClick={
                            handlePlanAction
                        }

                        sx={{
                            mt: 3,

                            py: 1.5,

                            borderRadius: 3,

                            fontWeight:
                                "bold",

                            fontSize:
                                "1rem"
                        }}
                    >

                        {
                            checkoutLoading

                                ? (

                                    <>

                                        <CircularProgress
                                            size={20}
                                            sx={{
                                                mr: 1
                                            }}
                                        />

                                        Creating Order...

                                    </>

                                )

                                : isCurrentPlan

                                    ? "Current Plan"

                                    : isFree

                                        ? "Free Plan"

                                        : "Upgrade Now"
                        }

                    </Button>

                </CardContent>

            </Card>


            {/* =====================================
                PAYMENT CALLBACK RECEIVED
               ===================================== */}

            <Snackbar
                open={paymentOpen}

                autoHideDuration={6000}

                onClose={() =>
                    setPaymentOpen(false)
                }

                anchorOrigin={{
                    vertical: "top",
                    horizontal: "right"
                }}
            >

                <Alert
                    severity="info"

                    variant="filled"

                    onClose={() =>
                        setPaymentOpen(false)
                    }
                >

                    Payment received by checkout.
                    Server verification is required
                    before Pro activation.

                </Alert>

            </Snackbar>


            {/* =====================================
                ERROR
               ===================================== */}

            <Snackbar
                open={errorOpen}

                autoHideDuration={5000}

                onClose={() =>
                    setErrorOpen(false)
                }

                anchorOrigin={{
                    vertical: "top",
                    horizontal: "right"
                }}
            >

                <Alert
                    severity="error"

                    variant="filled"

                    onClose={() =>
                        setErrorOpen(false)
                    }
                >

                    {errorMessage}

                </Alert>

            </Snackbar>

        </>

    );

}