import { createTheme } from "@mui/material/styles";
import colors from "./colors";

const theme = createTheme({

    palette: {

        mode: "dark",

        primary: {

            main: colors.primary

        },

        secondary: {

            main: colors.secondary

        },

        background: {

            default: colors.background,

            paper: colors.surface

        }

    },

    shape: {

        borderRadius: 16

    },

    typography: {

        fontFamily: "Inter, sans-serif"

    }

});

export default theme;