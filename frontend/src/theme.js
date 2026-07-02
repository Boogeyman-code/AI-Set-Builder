import { createTheme } from "@mui/material/styles";

const theme = createTheme({

    palette: {

        mode: "dark",

        primary: {
            main: "#00E5FF"
        },

        secondary: {
            main: "#FF4081"
        },

        background: {
            default: "#0F172A",
            paper: "#1E293B"
        }
    },

    typography: {

        fontFamily: "Poppins, sans-serif",

        h4: {
            fontWeight: 700
        }
    }
});

export default theme;