import {
    Box,
    CircularProgress,
    IconButton,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Tooltip
} from "@mui/material";

import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlineOutlined";

export default function LibraryTable({
    sets,
    onDelete,
    deletingId
}) {

    return (

        <TableContainer
            component={Paper}
            sx={{
                borderRadius: 4,
                overflow: "hidden",
                border:
                    "1px solid rgba(255,255,255,0.08)"
            }}
        >

            <Table>

                <TableHead>

                    <TableRow>

                        <TableCell>
                            ID
                        </TableCell>

                        <TableCell>
                            Event
                        </TableCell>

                        <TableCell>
                            Genre
                        </TableCell>

                        <TableCell>
                            Duration
                        </TableCell>

                        <TableCell>
                            Crowd
                        </TableCell>

                        <TableCell align="center">
                            Action
                        </TableCell>

                    </TableRow>

                </TableHead>


                <TableBody>

                    {sets.map((set) => {

                        const isDeleting =
                            deletingId === set.id;

                        return (

                            <TableRow
                                key={set.id}
                                hover
                            >

                                <TableCell>
                                    {set.id}
                                </TableCell>

                                <TableCell>
                                    {set.event_type}
                                </TableCell>

                                <TableCell>
                                    {set.genre}
                                </TableCell>

                                <TableCell>
                                    {set.duration}
                                </TableCell>

                                <TableCell>
                                    {set.crowd_type}
                                </TableCell>

                                <TableCell align="center">

                                    <Tooltip
                                        title="Delete Set"
                                    >

                                        <Box
                                            component="span"
                                        >

                                            <IconButton
                                                color="error"
                                                disabled={
                                                    isDeleting
                                                }
                                                onClick={() =>
                                                    onDelete(set.id)
                                                }
                                            >

                                                {isDeleting ? (

                                                    <CircularProgress
                                                        size={20}
                                                    />

                                                ) : (

                                                    <DeleteOutlineIcon />

                                                )}

                                            </IconButton>

                                        </Box>

                                    </Tooltip>

                                </TableCell>

                            </TableRow>

                        );

                    })}

                </TableBody>

            </Table>

        </TableContainer>

    );

}