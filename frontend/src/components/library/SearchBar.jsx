import { TextField, InputAdornment } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";

export default function SearchBar({ search, setSearch }) {

    return (

        <TextField

            fullWidth

            placeholder="Search by Event or Genre..."

            value={search}

            onChange={(e) => setSearch(e.target.value)}

            slotProps={{
                input: {
                    startAdornment: (
                        <InputAdornment position="start">
                            <SearchIcon />
                        </InputAdornment>
                    )
                }
            }}

            sx={{

                mb:4,

                "& .MuiOutlinedInput-root":{

                    borderRadius:3

                }

            }}

        />

    );

}