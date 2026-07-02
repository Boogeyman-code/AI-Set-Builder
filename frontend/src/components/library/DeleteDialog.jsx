import {

    Dialog,

    DialogTitle,

    DialogContent,

    DialogActions,

    Button,

    Typography

} from "@mui/material";

export default function DeleteDialog({

    open,

    onClose,

    onConfirm,

    selectedSet

}) {

    return (

        <Dialog

            open={open}

            onClose={onClose}

        >

            <DialogTitle>

                Delete AI Set

            </DialogTitle>

            <DialogContent>

                <Typography>

                    Are you sure you want to delete

                    <b>

                        {" "}

                        {selectedSet?.event_type}

                    </b>

                    ?

                </Typography>

            </DialogContent>

            <DialogActions>

                <Button

                    onClick={onClose}

                >

                    Cancel

                </Button>

                <Button

                    color="error"

                    variant="contained"

                    onClick={onConfirm}

                >

                    Delete

                </Button>

            </DialogActions>

        </Dialog>

    );

}