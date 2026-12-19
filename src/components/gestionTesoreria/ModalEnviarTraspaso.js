import { Button, Modal } from '@mui/material';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { Typography, Grid, TextField } from '@mui/material';
import { LightTooltip } from '@/views/MiGestionViewV2'
import { Fragment, useState } from 'react';
import { CloseRounded } from '@mui/icons-material';
import SaveAsRoundedIcon from '@mui/icons-material/SaveAsRounded';
import clienteAxios, { cloudEndpoint } from '@/config/axios';
import tenant from '@/tenants';
import Swal from 'sweetalert2';
import { LoadingButton } from '@mui/lab';
import { tipeoSoloNumero } from '@/utils/validaciones';

export const ModalEnviarTraspaso = ({ fetchData, solicitudesSeleccionadas, sumarMontos }) => {

    // const
    const theme = createTheme({
        typography: { fontSize: 12 },
        palette: {
            primary: {
                main: '#00AB55',
            },
        },
    });

    const usuarioLogeado = JSON.parse(localStorage.UserLogged)
    const nombreUsuarioLogeado = `${usuarioLogeado.nombres} ${usuarioLogeado.apellidos}`

    const [show, setShow] = useState(false);
    const [loading, setLoading] = useState(false);
    const [egreso, setEgreso] = useState('');

    const handleChange = (e) => {
        setEgreso(e)
    }

    const openModal = () => {
        setShow(true)
    }

    const closeModal = () => {
        setShow(false)
    }

    const handleSubmit = async () => {
        const solicitud = {
            array_ids: solicitudesSeleccionadas,
            num_comp_egreso: egreso,
            // id_usuario: usuarioLogeado._id
            usuario: nombreUsuarioLogeado
        }
        try {
            setLoading(true)
            const response = await clienteAxios.put(cloudEndpoint('/pagos/agregar_egreso'), solicitud);
            if (response.status === 200) {
                Swal.fire({
                    icon: 'success',
                    title: 'Enviado',
                    text: 'El pago fue enviado con Ã©xito.'
                }).then(res => {
                    if (res) {
                        setShow(false);
                        fetchData();
                    }
                });
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'No enviado',
                    text: 'Ocurrio un error al intentar enviar el pago. Intente nuevamente.',
                });
            }
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'Ocurrio un error',
                text: 'Lo sentimos, no hemos podido enviar el pago en estos momentos. Intente mÃ¡s tarde.',
            });
        } finally {
            setLoading(false)
        }
    }


    return (
        <>
        <Fragment>
            <Grid item xs={6} align="right" my="auto">
                <LightTooltip title='Enviar pago traspaso'>
                    <LoadingButton
                        variant='contained'
                        color='primary'
                        // loading={loadingPagado}
                        loadingPosition='start'
                        startIcon={<SaveAsRoundedIcon />}
                        onClick={openModal}
                        disabled={solicitudesSeleccionadas.length > 0 ? false : true}
                    >
                        Enviar pago traspaso
                    </LoadingButton>
                </LightTooltip>
            </Grid>
            <ThemeProvider theme={theme}>
                <Modal open={show} onClose={closeModal} disableEscapeKeyDown>
                    <Grid
                        container
                        sx={{
                            position: 'absolute',
                            top: '50%',
                            left: '50%',
                            transform: 'translate(-50%, -50%)',
                            width: '20%',
                            bgcolor: 'background.paper',
                            boxShadow: 24,
                            p: 2,
                            borderRadius: '8px',
                            maxHeight: 720,
                            overflowY: 'auto'
                        }}
                    >
                        <Grid item xs={12} align='right' >
                            <CloseRounded sx={{ cursor: 'pointer' }} onClick={closeModal} />
                        </Grid>

                        <Grid item xs={12}>
                            <Typography variant='h6' sx={{ color: '#00AB55', paddingBottom: '1rem', textAlign: 'center', fontWeight: 'bold' }}>
                                ENVIAR PAGO A BANCO
                            </Typography>
                        </Grid>

                        <Grid
                            item
                            xs={12}
                            sx={{ backgroundColor: '#FFF', mt: 2, mb: 1, mx: 3, borderRadius: '8px', textAlign: 'center' }}
                        >
                            <Grid item xs={12} md={12}>
                                <Typography>Los despachos seleccionados serÃ¡n enviados como una solicitud de pago</Typography>
                            </Grid>
                            <Grid item xs={12} md={12}>
                                <Typography>Cantidad de despachos: {solicitudesSeleccionadas.length}</Typography>
                            </Grid>
                            <Grid item xs={12} md={12}>
                                <Typography>Monto Total: $ {sumarMontos.toLocaleString()}</Typography>
                            </Grid>
                            <Grid item xs={12} md={12} sx={{ mt: 4, mb: 2 }}>
                                <Typography>Para continuar ingrese el nro. de Egreso</Typography>
                            </Grid>

                            <Grid item xs={12} md={12}>
                                <TextField
                                    sx={{ width: '100%' }}
                                    variant='outlined'
                                    size={'small'}
                                    label={'Nro. egreso'}
                                    value={egreso}
                                    onKeyPress={e => tipeoSoloNumero(e)}
                                    onChange={e => handleChange(e.target.value)}
                                />
                            </Grid>
                        </Grid>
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
                                disabled={loading || !egreso}
                                onClick={() => handleSubmit()}
                            >
                                CreaciÃ³n de pago
                            </Button>
                        </Grid>
                    </Grid>
                </Modal>
            </ThemeProvider>
        </Fragment >
        </>
    )
}

