import { Card } from "@mui/material";

export default function GlassCard({ children }) {

    return (

        <Card
            sx={{
                background: "rgba(30,41,59,0.85)",
                backdropFilter: "blur(20px)",
                borderRadius: 5,
                border: "1px solid rgba(255,255,255,0.08)",
                boxShadow:
                    "0 8px 30px rgba(0,0,0,.25)",
                p:2
            }}
        >

            {children}

        </Card>

    );

}