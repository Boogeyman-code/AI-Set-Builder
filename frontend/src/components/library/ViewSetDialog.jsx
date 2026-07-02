import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
    Divider
} from "@mui/material";

export default function ViewSetDialog({

    open,

    onClose,

    selectedSet

}) {

    if (!selectedSet) return null;

    return (

        <Dialog

            open={open}

            onClose={onClose}

            fullWidth

            maxWidth="md"

        >

            <DialogTitle>

                🎧 {selectedSet.event_type}

            </DialogTitle>

            <Divider />

            <DialogContent>

                <Typography>

                    <b>Genre :</b> {selectedSet.genre}

                </Typography>

                <Typography>

                    <b>Duration :</b> {selectedSet.duration}

                </Typography>

                <Typography mb={3}>

                    <b>Crowd :</b> {selectedSet.crowd_type}

                </Typography>

                <Divider sx={{ mb:3 }} />

                <Typography

                    sx={{

                        whiteSpace:"pre-wrap",

                        lineHeight:2

                    }}

                >

                    {selectedSet.generated_set}

                </Typography>

            </DialogContent>

            <DialogActions>

                <Button

                    onClick={onClose}

                    variant="contained"

                >

                    Close

                </Button>

            </DialogActions>

        </Dialog>

    );

}