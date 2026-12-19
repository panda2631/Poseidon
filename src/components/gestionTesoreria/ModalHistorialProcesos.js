import { Box, Input, Modal, TableBody, TableCell, TableContainer, TableHead, TableRow, TextareaAutosize } from '@mui/material';
import { createTheme, ThemeProvider } from '@mui/material/styles'

import { IconButton, Typography, Grid, Table } from '@mui/material';
import { Fragment, useState } from 'react';
import { LightTooltip } from '@/views/MiGestionViewV2';
import { CloseRounded } from '@mui/icons-material';
import MessageIcon from '@mui/icons-material/Message';
import { formatearFechaHoraMinuto, formatearFechaHoraMinutoSegundo } from '../GenericActions';
import { addCommas, removeNonNumeric } from '@/utils/validaciones';

function ModalHistorialProcesos({ dataSolicitud }) {

    const [show, setShow] = useState(false);

    // const
    const theme = createTheme({
        typography: { fontSize: 12 },
        palette: {
            primary: {
                main: '#00AB55',
            },
        },
    });

    const closeModal = () => {
        setShow(false)
    }

    return (
        <Fragment>
            <LightTooltip title='Historial de procesos' placement={'top'}>
                <IconButton
                    sx={{
                        "& :hover": {
                            transition: 'ease-out 0.3s',
                            color: '#00AB55'
                        }
                    }}
                    children={<MessageIcon fontSize='small' />}
                    onClick={() => setShow(true)}
                />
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
                            width: '50%',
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
                                Historial de procesos
                            </Typography>
                        </Grid>
                        <Grid item xs={1} align='right'>
                            <CloseRounded sx={{ cursor: 'pointer' }} onClick={closeModal} />
                        </Grid>
                        <Grid item xs={12} sx={{ borderBottom: '1px solid #E6E9EC', mb: 2, display: 'flex' }} />
                        <Grid item xs={6}>
                            <Box display='flex' mb={1}>
                                <Typography fontWeight='bold' sx={{ mx: 2, flex: 0.2 }}>Despacho</Typography>
                                <Typography sx={{ flex: 0.8 }}>{dataSolicitud.detalle?.length > 0 && (dataSolicitud.detalle[0].numero_despacho ?? '-')}</Typography>
                            </Box>
                            <Box display='flex' mb={1}>
                                <Typography fontWeight='bold' sx={{ mx: 2, flex: 0.2 }}>Pagar a</Typography>
                                <Typography sx={{ flex: 0.8 }}>{dataSolicitud.pagar ?? '-'}</Typography>
                            </Box>
                        </Grid>
                        <Grid item xs={6}>
                            <Box display='flex' mb={1}>
                                <Typography fontWeight='bold' sx={{ mx: 2, flex: 0.3 }}>Monto total</Typography>
                                <Typography sx={{ flex: 0.7 }}>${addCommas(removeNonNumeric(dataSolicitud.monto_total ?? 0))}</Typography>
                            </Box>
                            <Box display='flex' mb={1}>
                                <Typography fontWeight='bold' sx={{ mx: 2, flex: 0.3 }}>NÃºmero de egreso</Typography>
                                <Typography sx={{ flex: 0.7 }}>{dataSolicitud.num_comp_egreso ?? '-'}</Typography>
                            </Box>
                        </Grid>
                        {
                            dataSolicitud.comentario_extra?.length > 0 
                            ?
                            <>
                            <Grid item xs={12}>
                                <Box display='flex' mb={1}>
                                    <Typography fontWeight='bold' sx={{ mx: 2, flex: 0.2 }}>Comentario adicional</Typography>
                                    <TextareaAutosize
                                        maxRows={5}
                                        maxLength={500}
                                        disabled
                                        sx={{ borderRadius: '3px !important' }}
                                        value={dataSolicitud.comentario_extra}
                                    />
                                </Box>
                            </Grid>
                            </> : <></>
                        }

                    <Grid
                        item
                        xs={12}
                        sx={{ backgroundColor: '#FFF', mt: 2, mb: 1, borderRadius: '8px' }}
                    >
                        <TableContainer sx={{ maxHeight: '300px' }}>
                            <Table stickyHeader aria-label="sticky table">
                                <TableHead sx={{ backgroundColor: '#efefef' }}>
                                    <TableRow>
                                        <TableCell sx={{ py: 1 }}>
                                            TÃ­tulo
                                        </TableCell>
                                        <TableCell sx={{ py: 1 }}>
                                            Usuario
                                        </TableCell>
                                        <TableCell sx={{ py: 1 }}>
                                            Fecha
                                        </TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {dataSolicitud?.historial_procesos?.length > 0
                                        ?
                                        dataSolicitud.historial_procesos.map((item, index) => (
                                            <TableRow key={index}>
                                                <TableCell sx={{ py: 1 }}>
                                                    {item.titulo}
                                                </TableCell>
                                                <TableCell sx={{ py: 1 }}>
                                                    {item.usuario}
                                                </TableCell>
                                                <TableCell sx={{ py: 1 }}>
                                                    {item._id}
                                                    {formatearFechaHoraMinutoSegundo(item.fecha)}
                                                </TableCell>
                                            </TableRow>
                                        ))
                                        :
                                        <Typography ml={2} my={2}>No se encontrÃ³ historial...</Typography>
                                    }
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Grid>
                </Grid>
            </Modal>
        </ThemeProvider>
        </Fragment >
    )
}

export default ModalHistorialProcesos;

export const sxInputMui = {
    border: '1px solid #C4C4C4',
    borderRadius: '3px',
    width: '100%',
    minHeight: '36px',
    pl: 1
}

