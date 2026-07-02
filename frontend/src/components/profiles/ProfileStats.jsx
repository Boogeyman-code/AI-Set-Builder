import {

    Avatar,
    Box,
    Card,
    CardContent,
    Typography,
    Divider,
    Chip,
    Stack

} from "@mui/material";

import PersonIcon from "@mui/icons-material/Person";

export default function ProfileCard({

    profile

}) {

    if (!profile) return null;

    return (

        <Card

            sx={{

                borderRadius:4,

                boxShadow:5

            }}

        >

            <CardContent>

                <Box

                    display="flex"

                    flexDirection="column"

                    alignItems="center"

                >

                    <Avatar

                        sx={{

                            width:110,

                            height:110,

                            fontSize:42,

                            bgcolor:"#7c3aed"

                        }}

                    >

                        <PersonIcon

                            fontSize="large"

                        />

                    </Avatar>

                    <Typography

                        variant="h5"

                        mt={2}

                        fontWeight="bold"

                    >

                        {profile.name}

                    </Typography>

                    <Typography

                        color="text.secondary"

                    >

                        {profile.email}

                    </Typography>

                    <Chip

                        label="Free Plan"

                        color="success"

                        sx={{ mt:2 }}

                    />

                </Box>

                <Divider sx={{ my:3 }} />

                <Stack spacing={2}>

                    <Typography>

                        <b>User ID :</b> {profile.id}

                    </Typography>

                    <Typography>

                        <b>Name :</b> {profile.name}

                    </Typography>

                    <Typography>

                        <b>Email :</b> {profile.email}

                    </Typography>

                    <Typography>

                        <b>Account :</b> Free Plan

                    </Typography>

                </Stack>

            </CardContent>

        </Card>

    );

}