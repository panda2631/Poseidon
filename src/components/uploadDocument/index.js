"use client";

import { useCallback, useEffect, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import DeleteIcon from '@mui/icons-material/Delete';
import { Button, Grid, IconButton, Modal, Typography } from '@mui/material';
import { Container, Box, Paper } from '@mui/material';
import BackupIcon from '@mui/icons-material/Backup';
import iconDescarga from '@/icons/CarpetaDigital/descarga.png';
import LightTooltip from '@/components/Tooltip/LightTooltip';


export default function UploadDocument({ fn, toggler, setToggler, tooltip }) {
    const [documentos, setDocumentos] = useState(null);
    const [archivo, setArchivo] = useState(undefined);

    const onDrop = useCallback(acceptedFiles => {
        if (acceptedFiles.length > 0) {
            setArchivo(acceptedFiles[0]);
        }
    }, [])


    const { getRootProps, getInputProps, isDragActive, fileRejections, isDragAccept } = useDropzone({
        onDrop,
        multiple: false
    })

    let errorArchivo = isDragActive && !isDragAccept ? "#F5B7B1" : "#F4F6F8";

    useEffect(() => {
        if (fileRejections.length > 0) {
            alert("Solo puedes subir un archivo.");
        }
    }, [fileRejections])


    function sendImage() {
        fn(archivo)
        setToggler(false)
    }


    return (
        <>
            <LightTooltip title={tooltip} placement="top">
                <Button variant="contained" color="primary" onClick={() => setToggler(true)}><BackupIcon /></Button>
            </LightTooltip>
            <Modal open={toggler} onClose={() => setToggler(false)} >
                <Box
                    sx={{
                        boxSizing: 'border-box',
                        display: 'flex',
                        flexWrap: 'wrap',
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        backgroundColor: '#fff',
                        boxShadow: ' 0px 11px 15px -7px rgb(0 0 0 / 20%), 0px 24px 38px 3px rgb(0 0 0 / 14%), 0px 9px 46px 8px rgb(0 0 0 / 12%)',
                        padding: '16px',
                        borderRadius: '8px',
                    }}>
                    <Box>
                        <Grid container>
                            <Grid align="center" sx={{
                                backgroundColor: errorArchivo,
                                outline: "1px dashed #EAEDED",
                                minHeight: "450px"
                            }} {...getRootProps()} item xs={12}>
                                <img style={{ marginTop: "113px" }} src={iconDescarga} alt="icono descargar" />
                                <input {...getInputProps()} />
                                <Button sx={{ mt: 2, mb: 1 }} variant="contained">Subir </Button>
                                <Typography sx={{ mb: 3 }}>Arroja los documentos aquÃ­</Typography>
                            </Grid>
                            {archivo &&
                                <Grid container mt={1} sx={{ backgroundColor: "#F4F6F8", cursor: "pointer" }}
                                    onClick={() => setArchivo(undefined)}>
                                    <Grid item my="auto" xs={10}>
                                        <Typography px={1} py={1}>{archivo.name}</Typography>
                                    </Grid>
                                    <Grid item xs={2}>
                                        <IconButton aria-label="delete">
                                            <DeleteIcon />
                                        </IconButton>
                                    </Grid>
                                </Grid>
                            }
                        </Grid>
                        <Box display='flex' justifyContent='center'>
                            <Button variant='contained' sx={{ m: 1 }} onClick={() => sendImage()}>Guardar cambios</Button>
                            <Button variant='contained' color='secondary' sx={{ m: 1 }} onClick={() => setToggler(false)}>Cancelar</Button>
                        </Box>
                    </Box>
                </Box>
            </Modal>
        </>

    )
}


