import {
    Box,
    Typography,
    Divider,
    CircularProgress,
    Button,
    Paper,
    Stack
} from "@mui/material";

import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import DownloadIcon from "@mui/icons-material/Download";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";

export default function AISetPreview({

    loading,

    generatedSet

}) {

    const copyPlaylist = () => {

        navigator.clipboard.writeText(generatedSet);

        alert("✅ Playlist copied to clipboard");

    };

    const downloadTXT = () => {

        const blob = new Blob(

            [generatedSet],

            {

                type: "text/plain"

            }

        );

        const url = window.URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;

        link.download = "AI_DJ_Set.txt";

        link.click();

        window.URL.revokeObjectURL(url);

    };

    return (

        <Box>

            <Typography

                variant="h5"

                fontWeight="bold"

            >

                🤖 AI Generated Set

            </Typography>

            <Typography

                color="text.secondary"

                mb={2}

            >

                Your professional AI-generated DJ playlist.

            </Typography>

            <Divider sx={{ mb:3 }} />

            {

                loading ?

                (

                    <Box

                        sx={{

                            display:"flex",

                            flexDirection:"column",

                            justifyContent:"center",

                            alignItems:"center",

                            minHeight:500

                        }}

                    >

                        <CircularProgress size={60} />

                        <Typography

                            mt={4}

                            variant="h6"

                        >

                            🤖 AI is Building Your DJ Set...

                        </Typography>

                        <Typography

                            color="gray"

                            mt={1}

                        >

                            Analyzing genre, crowd, energy & event...

                        </Typography>

                    </Box>

                )

                :

                generatedSet ?

                (

                    <>

                        <Stack

                            direction="row"

                            spacing={2}

                            mb={3}

                        >

                            <Button

                                variant="contained"

                                startIcon={<ContentCopyIcon />}

                                onClick={copyPlaylist}

                            >

                                Copy

                            </Button>

                            <Button

                                variant="outlined"

                                startIcon={<DownloadIcon />}

                                onClick={downloadTXT}

                            >

                                Download TXT

                            </Button>

                        </Stack>

                        <Paper

                            elevation={3}

                            sx={{

                                p:3,

                                borderRadius:4,

                                maxHeight:"620px",

                                overflowY:"auto",

                                background:"#fafafa"

                            }}

                        >

                            <Typography

                                sx={{

                                    whiteSpace:"pre-wrap",

                                    lineHeight:2,

                                    fontSize:"15px"

                                }}

                            >

                                {generatedSet}

                            </Typography>

                        </Paper>

                    </>

                )

                :

                (

                    <Box

                        sx={{

                            display:"flex",

                            flexDirection:"column",

                            justifyContent:"center",

                            alignItems:"center",

                            minHeight:500,

                            color:"gray"

                        }}

                    >

                        <AutoAwesomeIcon

                            sx={{

                                fontSize:80,

                                mb:2,

                                color:"#8b5cf6"

                            }}

                        />

                        <Typography

                            variant="h6"

                            fontWeight="bold"

                        >

                            AI Preview

                        </Typography>

                        <Typography

                            mt={1}

                            sx={{ textAlign: "center" }}

                        >

                            Configure your event and click

                            <br />

                            <b>Generate AI DJ Set</b>

                            <br />

                            to build your professional playlist.

                        </Typography>

                    </Box>

                )

            }

        </Box>

    );

}