import tenant from '@/tenants';
import { Alert, Button, Modal } from '@mui/material';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { Typography, Grid, IconButton, TextareaAutosize } from '@mui/material';
import { LightTooltip } from '@/components/Tooltip/LightTooltip'
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import { Fragment, useState } from 'react';
import ErrorIcon from '@mui/icons-material/Error';
import { CloseRounded, DocumentScanner, Check, Close } from '@mui/icons-material';
import { Print } from '@mui/icons-material';
import clienteAxiosCloud from '@/config/axiosCloud';
import Swal from 'sweetalert2';

export const EstadoRecepcion = ({ despacho, modulo, fetchData }) => {

    // const
    const theme = createTheme({
        typography: { fontSize: 12 },
        palette: {
            primary: {
                main: tenant.palette.primary.main,
            },
        },
    });

    const usuarioLogeado = JSON.parse(localStorage.UserLogged)
    const nombreUsuarioLogeado = `${usuarioLogeado.nombres} ${usuarioLogeado.apellidos}`

    const [show, setShow] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [etiqueta, setEtiqueta] = useState('');
    const [comentario, setComentario] = useState('')

    const handleChange = (e) => {
        setComentario(e.target.value)
    }

    const openModal = (etiqueta) => {
        setShow(true)
        setEtiqueta(etiqueta)
    }

    const closeModal = () => {
        setShow(false)
        setEtiqueta('')
    }

    const handleSubmit = async () => {
        const solicitud = {
            id_solicitud: despacho._id,
            id_usuario: usuarioLogeado._id
            // usuario: nombreUsuarioLogeado
        }
        try {
            const response = await clienteAxiosCloud.post('/carpeta-digital/mail_modificacion', solicitud);
            if (response.status === 200) {
                Swal.fire({
                    icon: 'success',
                    title: 'Enviado',
                    text: 'La notificaciÃ³n fue enviada con Ã©xito.'
                }).then(res => {
                    if (res) {
                        setShow(false);
                        setEtiqueta('');
                        fetchData();
                    }
                });
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'No enviado',
                    text: 'Ocurrio un error al intentar enviar la notificaciÃ³n. Intente nuevamente.',
                });
            }
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'Ocurrio un error',
                text: 'Lo sentimos, no hemos podido enviar la notificaciÃ³n en estos momentos. Intente mÃ¡s tarde.',
            });
        }
    }

    const handleConfirm = async (confirm) => {
        // let solicitud = {
        //     numero_despacho: despacho.info_despacho.numero_despacho
        // }
        // let url = 'recepcion/update_pistoleo'
        // if (!confirm) {
        // }
        try {
            let solicitud = {
                estado: confirm,
                numero_despacho: despacho.numero_despacho,
                id_solicitud: despacho._id,
                usuario: nombreUsuarioLogeado,
                detalle: comentario
            }
            let url = '/carpeta_digital/autorizacion'
            const response = await clienteAxiosCloud.put(url, solicitud);
            if (response.status === 200) {
                Swal.fire({
                    icon: 'success',
                    title: 'Enviado',
                    text: 'La solicitud fue actualizada con Ã©xito.'
                }).then(res => {
                    if (res) {
                        setShowConfirm(false);
                        setEtiqueta('');
                        fetchData();
                    }
                });
            } else if (response.status === 202) {
                Swal.fire({
                    icon: 'info',
                    title: 'Solicitud no actualizada',
                    text: 'La etiqueta se encuentra impresa.',
                });
            } else if (response.status === 404) {
                Swal.fire({
                    icon: 'info',
                    title: 'Solicitud no actualizada',
                    text: 'No se encontrÃ³ cambios en la solicitud. Intente nuevamente.',
                });
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Solicitud no actualizada',
                    text: 'Ocurrio un error al intentar actualizar la solicitud. Intente nuevamente.',
                });
            }
        } catch (error) {
            console.log("ðŸš€ -> handleConfirm -> error:", error)
            Swal.fire({
                icon: 'error',
                title: 'Ocurrio un error',
                text: 'Lo sentimos, no hemos podido actualizar la solicitud en estos momentos. Intente mÃ¡s tarde.',
            });
        }
    }


    return (
        <Fragment>
            <LightTooltip title={despacho.impreso ? 'OK' : 'Pendiente'} placement='top'>
                <IconButton onClick={() => openModal('impreso')} size='small'>
                    <DocumentScanner style={{ color: despacho.impreso ? tenant.palette.primary.main : '', transform: 'rotate(90deg)' }} />
                    {/* <FiberManualRecordIcon fontSize="2px" style={{ color: prioridad, borderRadius: 10, boxShadow: `0px 0px 2px 2px ${prioridad}` }} /> */}
                </IconButton>
            </LightTooltip>
            {despacho.estado === 'Aprobado' ?
                <LightTooltip title={despacho.estado} placement="top">
                    <IconButton onClick={() => openModal('estado')} size='small'>
                        <Print style={{ color: tenant.palette.primary.main }} />
                        {/* <FiberManualRecordIcon fontSize="2px" style={{ color: prioridad, borderRadius: 10, boxShadow: `0px 0px 2px 2px ${prioridad}` }} /> */}
                    </IconButton>
                </LightTooltip>
                :
                modulo === "recepcion" ?
                    <LightTooltip title={despacho.estado} placement="top">
                        <IconButton onClick={() => setShowConfirm(true)} size='small'>
                            <Print style={{ opacity: 1 }} />
                            {/* <FiberManualRecordIcon fontSize="2px" style={{ color: prioridad, borderRadius: 10, boxShadow: `0px 0px 2px 2px ${prioridad}` }} /> */}
                        </IconButton>
                    </LightTooltip>
                    :
                    <LightTooltip title={"Ver estado"} placement="top">
                        <IconButton onClick={() => openModal('estado')} size='small'>
                            <Print style={{ opacity: 1 }} />
                            {/* <FiberManualRecordIcon fontSize="2px" style={{ color: prioridad, borderRadius: 10, boxShadow: `0px 0px 2px 2px ${prioridad}` }} /> */}
                        </IconButton>
                    </LightTooltip>
            }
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
                        <Grid item xs={12}>
                            <Typography variant='h6' sx={{ color: tenant.palette.primary.main, paddingBottom: '1rem', textAlign: 'center', fontWeight: 'bold' }}>
                                {etiqueta === 'estado' ? 'ImpresiÃ³n' : 'Etiqueta'}
                            </Typography>
                        </Grid>
                        <Grid item xs={1} align='right' sx={{ float: 'right', position: 'absolute', right: '15px' }}>
                            <CloseRounded sx={{ cursor: 'pointer' }} onClick={closeModal} />
                        </Grid>
                        <Grid item xs={12} sx={{ borderBottom: '1px solid #E6E9EC', mb: 2, display: 'flex' }} />

                        <Grid
                            item
                            xs={12}
                            sx={{ backgroundColor: '#FFF', mt: 2, mb: 1, mx: 3, borderRadius: '8px', textAlign: 'center' }}
                        >
                            <Grid item xs={12} md={12}>
                                <Typography marginBottom={2}>Estado: <b>{etiqueta === 'estado' ? despacho.estado : despacho.impreso ? 'OK' : 'Pendiente'}</b></Typography>
                            </Grid>
                            <Grid item xs={12} md={12}>
                                <Typography>
                                    {etiqueta === 'estado' ? (
                                        <>
                                            ObservaciÃ³n: {despacho.observacion || 'Sin observaciones'} <br />
                                            Aprobado por: {despacho.usuario_aprobacion || 'N/A'} <br />
                                            Fecha de aprobaciÃ³n: {despacho.fecha_aprobacion || 'N/A'}
                                        </>
                                    ) : (
                                        `Fecha de impresiÃ³n: ${despacho.impreso ? despacho.fecha_impreso : 'Pendiente'}`
                                    )}
                                </Typography>

                            </Grid>
                        </Grid>
                        {/*modulo === "recepcion" &&
                            <Grid
                                item
                                xs={'auto'}
                                sx={{ backgroundColor: '#FFF', mt: 2, mb: 1, borderRadius: '8px', marginInline: 'auto' }}
                            >
                                <Button
                                    id='btn-notificar'
                                    variant='contained'
                                    color='primary'
                                    sx={{ height: '40px', color: '#FFF', textTransform: 'none', mt: 2, px: 4 }}
                                    disabled={etiqueta === 'estado' ? (despacho.estado === 'Aprobado' ? false : true) : !despacho.impreso}
                                    onClick={() => handleSubmit()}
                                >
                                    Notificar
                                </Button>
                            </Grid>
                        */}
                    </Grid>
                </Modal>
            </ThemeProvider>
            <ThemeProvider theme={theme}>
                <Modal open={showConfirm} onClose={() => setShowConfirm(false)} disableEscapeKeyDown>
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
                        <Grid item xs={12}>
                            <Typography variant='h6' sx={{ color: tenant.palette.primary.main, paddingBottom: '1rem', textAlign: 'center', fontWeight: 'bold' }}>
                                ImpresiÃ³n
                            </Typography>
                        </Grid>
                        <Grid item xs={1} align='right' sx={{ float: 'right', position: 'absolute', right: '15px' }}>
                            <CloseRounded sx={{ cursor: 'pointer' }} onClick={() => setShowConfirm(false)} />
                        </Grid>
                        <Grid item xs={12} sx={{ borderBottom: '1px solid #E6E9EC', mb: 2, display: 'flex' }} />

                        <Grid
                            item
                            xs={12}
                            sx={{ backgroundColor: '#FFF', mt: 2, mb: 1, mx: 3, borderRadius: '8px' }}
                        >
                            <Grid item xs={12} md={12}>
                                <Typography marginBottom={2}>Recuerda que puedes dejar un comentario en caso de confirmar o rechazar, podrÃ¡s verlo en "Notas y seguimiento".</Typography>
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
                            xs={6}
                            sx={{ backgroundColor: '#FFF', mt: 2, mb: 1, borderRadius: '8px', display: 'flex', justifyContent: 'space-between', marginInline: 'auto' }}
                        >
                            {/* <Button
                                id='btn-rechazar'
                                variant='contained'
                                color='error'
                                sx={{ height: '40px', color: '#FFF', textTransform: 'none', mt: 2, px: 4 }}
                                startIcon={<Close />}
                                onClick={() => handleConfirm("Anulado")}
                            >
                                Rechazar
                            </Button> */}
                            <Button
                                id='btn-confirmar'
                                variant='contained'
                                color='primary'
                                sx={{ height: '40px', color: '#FFF', textTransform: 'none', mt: 2, px: 4 }}
                                startIcon={<Check />}
                                onClick={() => handleConfirm("Aprobado")}
                            //disabled={!despacho.impreso}
                            >
                                Confirmar
                            </Button>
                        </Grid>
                    </Grid>
                </Modal>
            </ThemeProvider>
        </Fragment >
    )
}




