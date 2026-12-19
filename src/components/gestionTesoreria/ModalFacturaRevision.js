import { Box, Input, Button, Modal } from '@mui/material';
import { createTheme, ThemeProvider } from '@mui/material/styles'

import { IconButton, Typography, Grid, TextareaAutosize } from '@mui/material';
import { Fragment, useState } from 'react';
import { LightTooltip } from '@/views/MiGestionViewV2';
import { CloseRounded } from '@mui/icons-material';
import { Check, Close } from '@mui/icons-material';
import clienteAxios from '@/config/axios';
import Swal from 'sweetalert2';

function ModalFacturaRevision({ dataSolicitud, setActualizarData }) {
    const usuarioLogeado = JSON.parse(localStorage.UserLogged)
    const nombreUsuarioLogeado = `${usuarioLogeado.nombres} ${usuarioLogeado.apellidos}`

    const [show, setShow] = useState(false);
    const [comentario, setComentario] = useState('')

    // const
    const theme = createTheme({
        typography: { fontSize: 12 },
        palette: {
            primary: {
                main: '#00AB55',
            },
        },
    });

    const handleChange = (e) => {
        setComentario(e.target.value)
    }

    const handleSubmit = async (aprobado) => {
        const solicitud = {
            _id: dataSolicitud._id,
            comentario_modificacion: comentario,
            usuario: nombreUsuarioLogeado,
            aprobado: aprobado
        }
        try {
            const response = await clienteAxios.put('pagos/autorizacion_pago', solicitud);
            if (response.status === 200) {              
                Swal.fire({
                  icon: 'success',
                  title: 'Solicitud actualizada',
                  text: 'La informaciÃ³n ingresada fue actualizada con Ã©xito.'
                }).then(res => {
                  if (res) {
                    setShow(false);
                    setActualizarData(true);
                  }
                });
            } else {
              Swal.fire({
                icon: 'error',
                title: 'Solicitud no actualizada',
                text: 'Ocurrio un error al intentar actualizar la solicitud. Intente nuevamente.',
              });
            }
          } catch (error) {
            Swal.fire({
              icon: 'error',
              title: 'Ocurrio un error',
              text: 'Lo sentimos, no hemos podido actualizar la solicitud en estos momentos. Intente mÃ¡s tarde.',
            });
          }
    }

    const closeModal = () => {
        setShow(false)
    }    

    return (
        <Fragment>
            <LightTooltip title='Historial de procesos' placement={'top'}>
                <Button
                    variant='outlined'
                    onClick={() => setShow(true)}
                    disabled={dataSolicitud?.estado_revicion !== 'Pendiente' ? true : false}
                >
                    Revisar
                </Button>
            </LightTooltip>
            <ThemeProvider theme={theme}>
                <Modal open={show} onClose={closeModal} disableEscapeKeyDown>
                    <Grid
                        container
                        sx={{
                            position: 'absolute',
                            top: '50%',
                            left: '50%',
                            transform: 'translate(-50%, -50%)',
                            width: '25%',
                            bgcolor: 'background.paper',
                            boxShadow: 24,
                            p: 2,
                            borderRadius: '8px',
                            maxHeight: 720,
                            overflowY: 'auto'
                        }}
                    >
                        <Grid item xs={11}>
                            <Typography variant='h6' sx={{ color: '#00AB55', paddingBottom: '1rem' }}>
                                RevisiÃ³n
                            </Typography>
                        </Grid>
                        <Grid item xs={1} align='right'>
                            <CloseRounded sx={{ cursor: 'pointer' }} onClick={closeModal} />
                        </Grid>
                        <Grid item xs={12} sx={{ borderBottom: '1px solid #E6E9EC', mb: 2, display: 'flex' }} />

                        <Grid
                            item
                            xs={12}
                            sx={{ backgroundColor: '#FFF', mt: 2, mb: 1, mx: 3, borderRadius: '8px' }}
                        >
                            <Grid item xs={12} md={12}>
                                <Typography marginBottom={2}>Recuerda que puedes dejar un comentario en caso de aprobar o rechazar, podrÃ¡s verlo en "Notas y seguimiento".</Typography>
                            </Grid>
                            <Grid item xs={12} md={12}>
                                <Typography>Comentario</Typography>
                            </Grid>
                            <Grid item xs={12} md={12}>
                                <TextareaAutosize
                                    minRows={3}
                                    maxRows={3}
                                    maxLength={50}
                                    sx={{ mx: 3 }}
                                    placeholder='Ingrese comentario'
                                    value={comentario}
                                    onChange={handleChange}
                                />
                            </Grid>
                        </Grid>
                        <Grid
                            item
                            xs={9}
                            sx={{ backgroundColor: '#FFF', mt: 2, mb: 1, borderRadius: '8px', display: 'flex', justifyContent: 'space-between', marginInline: 'auto' }}
                        >
                            <Button
                                id='btn-rechazar'
                                variant='contained'
                                color='error'
                                sx={{ height: '40px', color: '#FFF', textTransform: 'none', mt: 2, px: 4 }}
                                startIcon={<Close />}
                                onClick={() => handleSubmit(false)}
                            >
                                Rechazar
                            </Button>
                            <Button
                                id='btn-aprobar'
                                variant='contained'
                                color='primary'
                                sx={{ height: '40px', color: '#FFF', textTransform: 'none', mt: 2, px: 4 }}
                                startIcon={<Check />}
                                onClick={() => handleSubmit(true)}
                            >
                                Aprobar
                            </Button>
                        </Grid>
                    </Grid>
                </Modal>
            </ThemeProvider>
        </Fragment >
    )
}

export default ModalFacturaRevision;

export const sxInputMui = {
    border: '1px solid #C4C4C4',
    borderRadius: '3px',
    width: '100%',
    minHeight: '36px',
    pl: 1
}

