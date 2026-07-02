import { useEffect, useMemo, useState } from "react";

import {
    Typography,
    Grid,
    Box,
    CircularProgress
} from "@mui/material";

import DashboardLayout from "../layouts/DashboardLayout";

import SearchBar from "../components/library/SearchBar";
import LibraryCard from "../components/library/LibraryCard";
import ViewSetDialog from "../components/library/ViewSetDialog";
import DeleteDialog from "../components/library/DeleteDialog";

import {
    getMySets,
    deleteSet
} from "../services/libraryService";

export default function MyLibrary() {

    const [sets, setSets] = useState([]);

    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");

    const [selectedSet, setSelectedSet] = useState(null);

    const [viewOpen, setViewOpen] = useState(false);

    const [deleteOpen, setDeleteOpen] = useState(false);

    useEffect(() => {

        loadSets();

    }, []);

    const loadSets = async () => {

        try {

            setLoading(true);

            const user = JSON.parse(localStorage.getItem("user"));

            const data = await getMySets(user.id);

            setSets(data);

        }

        catch (error) {

            console.log(error);

        }

        finally {

            setLoading(false);

        }

    };

    const filteredSets = useMemo(() => {

        return sets.filter((set) =>

            set.event_type
                .toLowerCase()
                .includes(search.toLowerCase())

            ||

            set.genre
                .toLowerCase()
                .includes(search.toLowerCase())

        );

    }, [sets, search]);

    const handleView = (set) => {

        setSelectedSet(set);

        setViewOpen(true);

    };

    const handleDelete = (set) => {

        setSelectedSet(set);

        setDeleteOpen(true);

    };

    const confirmDelete = async () => {

        try {

            await deleteSet(selectedSet.id);

            setDeleteOpen(false);

            loadSets();

        }

        catch (error) {

            console.log(error);

        }

    };

    if (loading) {

        return (

            <DashboardLayout>

                <Box sx={{ display: "flex", justifyContent: "center" }} mt={10}>

                    <CircularProgress />

                </Box>

            </DashboardLayout>

        );

    }

    return (

        <DashboardLayout>

            <Typography

                variant="h3"

                fontWeight="bold"

                mb={1}

            >

                🎵 My Library

            </Typography>

            <Typography

                color="text.secondary"

                mb={4}

            >

                Manage all your AI generated DJ Sets.

            </Typography>

            <SearchBar

                search={search}

                setSearch={setSearch}

            />

            {

                filteredSets.length === 0 ?

                (

                    <Box mt={10} sx={{ textAlign: "center" }}>

                        <Typography

                            variant="h5"

                        >

                            No AI Sets Found

                        </Typography>

                    </Box>

                )

                :

                (

                    <Grid

                        container

                        spacing={3}

                    >

                        {

                            filteredSets.map((set) => (

                                <Grid size={{ xs: 12, md: 6, lg: 4 }} key={set.id}>

                                    <LibraryCard

                                        set={set}

                                        onView={handleView}

                                        onDelete={handleDelete}

                                    />

                                </Grid>

                            ))

                        }

                    </Grid>

                )

            }

            <ViewSetDialog

                open={viewOpen}

                onClose={() => setViewOpen(false)}

                selectedSet={selectedSet}

            />

            <DeleteDialog

                open={deleteOpen}

                onClose={() => setDeleteOpen(false)}

                onConfirm={confirmDelete}

                selectedSet={selectedSet}

            />

        </DashboardLayout>

    );

}