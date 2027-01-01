import {
    Box,
    Button,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    Typography
} from "@mui/material";

import LockIcon from "@mui/icons-material/Lock";
import WorkspacePremiumIcon from "@mui/icons-material/WorkspacePremium";

export default function UpgradeDialog({
    open,
    onClose,
    onViewPlans
    , usage
}) {

    return (

        <Dialog
            open={open}
            onClose={onClose}
            fullWidth
            maxWidth="sm"
            PaperProps={{
                sx: {
                    borderRadius: 5,
                    background:
                        "linear-gradient(145deg, #1E293B, #0F172A)",
                    border:
                        "1px solid rgba(255,255,255,0.08)"
                }
            }}
        >

            <DialogTitle>

                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1.5
                    }}
                >

                    <LockIcon color="warning" />

                    <Typography
                        variant="h5"
                        fontWeight="bold"
                    >
                        Free AI Set Used
                    </Typography>

                </Box>

            </DialogTitle>

            <Divider />

            <DialogContent>

                <Box
                    sx={{
                        textAlign: "center",
                        py: 2
                    }}
                >

                    <WorkspacePremiumIcon
                        sx={{
                            fontSize: 75,
                            color: "#8B5CF6",
                            mb: 2
                        }}
                    />

                    <Typography
                        variant="h5"
                        fontWeight="bold"
                        mb={2}
                    >
                        {usage?.message || "You've used your 1 lifetime free AI DJ Set"}
                    </Typography>

                    {usage ? (

                        <Typography color="text.secondary" mb={3}>
                            Plan: {usage.plan} • Used: {usage.used} • Remaining: {usage.remaining} • Limit Type: {usage.limit_type}
                        </Typography>

                    ) : (

                        <Typography
                            color="text.secondary"
                            mb={3}
                        >
                            Upgrade to Pro to continue creating AI-powered DJ sets.
                        </Typography>

                    )}

                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "center",
                            gap: 1,
                            flexWrap: "wrap",
                            mb: 3
                        }}
                    >

                        <Chip
                            label="Unlimited AI Sets"
                            color="success"
                        />

                        <Chip
                            label="Advanced Features"
                            color="secondary"
                        />

                        <Chip
                            label="Priority Support"
                            color="primary"
                        />

                    </Box>

                    <Box
                        sx={{
                            p: 2.5,
                            borderRadius: 3,
                            background:
                                "rgba(124,58,237,0.12)",
                            border:
                                "1px solid rgba(139,92,246,0.25)"
                        }}
                    >

                        <Typography
                            fontWeight="bold"
                            mb={1}
                        >
                            Pro starts at
                        </Typography>

                        <Typography
                            variant="h4"
                            fontWeight="bold"
                            color="secondary"
                        >
                            ₹549 / month
                        </Typography>

                        <Typography
                            color="text.secondary"
                            mt={1}
                        >
                            Or ₹4,999 / year
                        </Typography>

                    </Box>

                </Box>

            </DialogContent>

            <DialogActions
                sx={{
                    px: 3,
                    pb: 3,
                    gap: 1
                }}
            >

                <Button
                    onClick={onClose}
                    color="inherit"
                >
                    Maybe Later
                </Button>

                <Button
                    variant="contained"
                    onClick={onViewPlans}
                    startIcon={
                        <WorkspacePremiumIcon />
                    }
                >
                    View Pro Plans
                </Button>

            </DialogActions>

        </Dialog>

    );

}