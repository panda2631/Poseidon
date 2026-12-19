
import { Fragment, useState } from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Grid, IconButton } from '@mui/material';
import { LightTooltip } from '@/views/MiGestionViewV2';

import SmartToyOutlinedIcon from '@mui/icons-material/SmartToyOutlined';
import clienteAxios from '@/config/axios';
import Swal from 'sweetalert2';


export const ModalInscripcionAuto = ({ dataSolicitud, inscribirSolicitud }) => {

    const [open, setOpen] = useState(false);

    const handleClickOpen = () => {
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
    };

    return (
        <Fragment>
            <LightTooltip title={'Volver a enviar a Banco'} placement='top'>
                <IconButton 
                    sx={{
                        "& :hover": {
                            transition: 'ease-out 0.3s',
                            color: '#00AB55'
                        }
                    }}
                    children={<SmartToyOutlinedIcon fontSize='small' />}
                    onClick={handleClickOpen} />
            </LightTooltip>
            <Dialog
                open={open}
                onClose={handleClose}
                maxWidth={'sm'}
                aria-labelledby="alert-dialog-title"
                aria-describedby="alert-dialog-description"
            >
                <DialogTitle id="alert-dialog-title">
                    {"Â¿EstÃ¡ seguro de enviar a ROBOT a Agregar a Banco nuevamente?"}
                </DialogTitle>
                {/* <DialogContent>
                    <DialogContentText id="alert-dialog-description">
                        Let Google help apps determine location. This means sending anonymous
                        location data to Google, even when no apps are running.
                    </DialogContentText>
                </DialogContent> */}
                <DialogActions>
                    <Grid
                        item
                        xs={9}
                        sx={{ backgroundColor: '#FFF', mt: 2, mb: 1, borderRadius: '8px', display: 'flex', justifyContent: 'space-between', marginInline: 'auto' }}
                    >
                        <Button
                            id='btn-cancelar'
                            variant='outlined'
                            sx={{ height: '40px', textTransform: 'none', mt: 2, px: 4 }}
                            onClick={handleClose}
                        >
                            Cancelar
                        </Button>
                        <Button
                            id='btn-confirmar'
                            variant='contained'
                            sx={{ height: '40px', color: '#FFF', textTransform: 'none', mt: 2, px: 4 }}
                            onClick={inscribirSolicitud}
                            autoFocus
                        >
                            Si, confirmo.
                        </Button>
                    </Grid>
                </DialogActions>
            </Dialog>
        </Fragment>
    )
}
