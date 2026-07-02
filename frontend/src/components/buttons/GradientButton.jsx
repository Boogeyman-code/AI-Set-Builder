import Button from "@mui/material/Button";

export default function GradientButton({

    children,

    ...props

}) {

    return (

        <Button

            fullWidth

            size="large"

            {...props}

            sx={{

                background:
                    "linear-gradient(90deg,#7C3AED,#06B6D4)",

                borderRadius:4,

                py:2,

                fontWeight:"bold",

                textTransform:"none",

                fontSize:16,

                "&:hover":{

                    background:
                    "linear-gradient(90deg,#6D28D9,#0891B2)"

                }

            }}

        >

            {children}

        </Button>

    );

}