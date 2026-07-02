import {

    Card,
    CardContent,
    Typography,
    Stack,
    Button,
    Chip

} from "@mui/material";

import MusicNoteIcon from "@mui/icons-material/MusicNote";
import VisibilityIcon from "@mui/icons-material/Visibility";
import DeleteIcon from "@mui/icons-material/Delete";

export default function LibraryCard({

    set,

    onView,

    onDelete

}) {

    return (

        <Card

            sx={{

                borderRadius:4,

                height:"100%",

                transition:"0.3s",

                "&:hover":{

                    transform:"translateY(-5px)",

                    boxShadow:8

                }

            }}

        >

            <CardContent>

                <Stack

                    direction="row"

                    justifyContent="space-between"

                    alignItems="center"

                    mb={2}

                >

                    <Typography

                        variant="h6"

                        fontWeight="bold"

                    >

                        <MusicNoteIcon

                            sx={{

                                mr:1,

                                verticalAlign:"middle"

                            }}

                        />

                        {set.event_type}

                    </Typography>

                    <Chip

                        label={set.genre}

                        color="primary"

                    />

                </Stack>

                <Typography>

                    Duration : {set.duration}

                </Typography>

                <Typography>

                    Crowd : {set.crowd_type}

                </Typography>

                <Stack

                    direction="row"

                    spacing={2}

                    mt={3}

                >

                    <Button

                        fullWidth

                        variant="contained"

                        startIcon={<VisibilityIcon />}

                        onClick={() => onView(set)}

                    >

                        View

                    </Button>

                    <Button

                        fullWidth

                        color="error"

                        variant="outlined"

                        startIcon={<DeleteIcon />}

                        onClick={() => onDelete(set)}

                    >

                        Delete

                    </Button>

                </Stack>

            </CardContent>

        </Card>

    );

}