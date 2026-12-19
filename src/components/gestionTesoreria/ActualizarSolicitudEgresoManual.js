//React
import { useState, Fragment } from 'react';

//Material-ui
import {
  Button,
  Grid,
  Modal,
  Typography,
  TextField,
  createTheme,
  ThemeProvider,
  IconButton
} from '@mui/material';
import { CloseRounded } from '@mui/icons-material';
import SaveAsIcon from '@mui/icons-material/SaveAs';

//ConexiÃ³n
import clienteAxios from '@/config/axios';
import tenant from '@/tenants';

//Complementos
import { tipeoSoloNumero } from '@/utils/validaciones';
import { getUsuarioLogeado } from '@/utils/getUsuarioLogeado';
import Swal from 'sweetalert2';

//Componentes
import { LightTooltip } from '@/views/MiGestionViewV2/ModificarDespacho/modificarDespacho';

function ActualizarSolicitudEgresoManual({ dataSolicitud, cargarSolicitudes }) {
  const { nombres, apellidos } = getUsuarioLogeado;
  const nombreUsuarioLogeado = `${nombres} ${apellidos}`;

  const theme = createTheme({
    typography: { fontSize: 12 },
    palette: { primary: { main: '#00AB55' } },
  });

  const [egreso, setEgreso] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  function closeModal() {
    Swal.fire({
      icon: 'warning',
      title: 'Cerrar ventana',
      text: 'Toda la informaciÃ³n ingresada serÃ¡ eliminada. Â¿Desea cerrar?',
      showConfirmButton: true,
      confirmButtonText: 'Continuar',
      confirmButtonColor: '#00AB55',
      showDenyButton: true,
      denyButtonText: 'Si, cerrar',
    }).then(res => {
      if (res.isDenied) {
        setShow(false);
        setEgreso('');
      }
    });
  }

  async function actualizarSolicitud() {
    try {
      setLoading(true);
      const solicitud = {
        _id: dataSolicitud._id,
        num_comp_egreso: egreso,
        usuario: nombreUsuarioLogeado,
      };

      const response = await clienteAxios.put('egreso/asignar_numero_egreso', solicitud);

      if (response.status === 200) {
        cargarSolicitudes(false);
        Swal.fire({
          icon: 'success',
          title: 'Egreso actualizado',
          text: 'El nro. de egreso fue asignado con Ã©xito.',
        }).then(() => {
          setShow(false);
          setEgreso('');
        });
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'No se pudo asignar el nro. de egreso. Intente nuevamente.',
        });
      }
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'OcurriÃ³ un error',
        text: 'No hemos podido asignar el nro. de egreso en estos momentos.',
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Fragment>
      <LightTooltip title='Asigna el nro. de egreso.'>
        <IconButton
          sx={{
            '&:hover': { transition: 'ease-out 0.3s', color: '#00AB55' }
          }}
          children={<SaveAsIcon fontSize='small' />}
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
              width: '20%',
              bgcolor: 'background.paper',
              boxShadow: 24,
              p: 2,
              borderRadius: '8px',
            }}
          >
            <Grid item xs={12} align='right'>
              <CloseRounded sx={{ cursor: 'pointer' }} onClick={closeModal} />
            </Grid>

            <Grid item xs={12}>
              <Typography variant='h6' sx={{ color: '#00AB55', pb: 2, textAlign: 'center', fontWeight: 'bold' }}>
                ASIGNAR NRO. EGRESO
              </Typography>
            </Grid>

            <Grid item xs={12} sx={{ textAlign: 'center', mb: 2 }}>
              <Typography>Beneficiario:</Typography>
              <Typography>{dataSolicitud?.pagar}</Typography>
            </Grid>

            <Grid item xs={12} sx={{ textAlign: 'center', mb: 2 }}>
              <Typography>Monto a pagar:</Typography>
              <Typography>$ {dataSolicitud?.monto_total?.toLocaleString()}</Typography>
            </Grid>

            <Grid item xs={12} sx={{ mt: 2 }}>
              <TextField
                sx={{ width: '100%' }}
                variant='outlined'
                size='small'
                label='Nro. Egreso'
                value={egreso}
                onKeyPress={e => tipeoSoloNumero(e)}
                onChange={e => setEgreso(e.target.value)}
              />
            </Grid>

            <Grid item xs={12} sx={{ textAlign: 'center', mt: 3 }}>
              <Button
                variant='contained'
                color='primary'
                sx={{ color: '#FFF', textTransform: 'none', px: 4 }}
                disabled={loading || !egreso}
                onClick={actualizarSolicitud}
              >
                Asignar nro. Egreso
              </Button>
            </Grid>
          </Grid>
        </Modal>
      </ThemeProvider>
    </Fragment>
  );
}

export default ActualizarSolicitudEgresoManual;

