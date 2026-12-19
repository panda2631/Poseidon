//React
import { useState, useEffect, Fragment } from 'react';

//Material-ui
import {
  Alert,
  Button,
  Grid,
  Modal,
  Typography,
  Table,
  TableContainer,
  TableBody,
  Autocomplete,
  TextField,
  TableHead,
  TableRow,
  TableCell,
  createTheme,
  ThemeProvider,
  TextareaAutosize,
  Input,
  IconButton
} from '@mui/material';
import { LoadingButton } from '@mui/lab';
import { CloseRounded } from '@mui/icons-material';
import EditIcon from '@mui/icons-material/Edit';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import { Checkbox, FormControlLabel } from '@mui/material';
import { createFilterOptions } from '@mui/material/Autocomplete';
import SaveAsIcon from '@mui/icons-material/SaveAs';

//ConexiÃ³n
import clienteAxios from '@/config/axios';
import tenant from '@/tenants';

//Complementos
import {
  tipeoRutSinPuntos,
  formatearRut,
  tipeoSoloNumero,
  checkIsNotEmpty,
  validAlfanumerico
} from '@/utils/validaciones';

import { getUsuarioLogeado } from '@/utils/getUsuarioLogeado';
import { addCommas, removeNonNumeric, esAlfanumerico } from '../../utils/validaciones'
import Swal from 'sweetalert2';

//Componentes
import { LightTooltip } from '@/views/MiGestionViewV2/ModificarDespacho/modificarDespacho';
import RowPago from './RowPago';
import ModalAgregarPago from './ModalAgregarPago';
import { formatearFechaConGuionYYYYMMDD } from '../GenericActions';
import AgregarCodigoAnalisis from '../agendaBancaria/AgregarCodigoAnalisis';
import AgregarCodigoAnalisisPago from '../agendaBancaria/AgregarCodigoAnalisisPago';
import RowEditarPago from './RowEditarPago';

// TOKEN

const filterOptions = createFilterOptions({
  // matchFrom: 'start',
  stringify: ({ nombre, rut, alias }) => `${nombre} // ${alias} // ${rut}`,
});

function ActualizarSolicitudTraspasoManual({ dataSolicitud, setActualizarData, cargarSolicitudes }) {
  // CONST
  const { nombres: nombreUsuario, apellidos: apellidoUsuario, _id: idUsuario, email: emailUsuario } = getUsuarioLogeado
  const nombreUsuarioLogeado = `${nombreUsuario} ${apellidoUsuario}`

  const theme = createTheme({
    typography: { fontSize: 12 },
    palette: {
      primary: {
        main: '#00AB55',
      },
    },
  });

  const headersListaPago = [
    { title: 'Despacho *', props: {}, key: '' },
    { title: 'Cliente *', props: {} },
    { title: 'Concepto *', props: {} },
    { title: 'Cod. factura *', props: {} },
    { title: 'Nro. factura *', props: {} },
    { title: 'Fecha factura *', props: {} },
    { title: 'Monto *', props: {} },
    { title: 'Documento *', props: {} },
    { title: '', props: {} },
  ];


  // USE-STATE
  const [traspaso, setTraspaso] = useState('');
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [pagos, setPagos] = useState([]);
  const [show, setShow] = useState(false);
  const [orden, setOrden] = useState('asc');
  const [ordenarPor, setOrdenarPor] = useState('');
  const [noAdd, setNoAdd] = useState(true);
  const [noConfirmar, setNoConfirmar] = useState(true);
  const [pagarA, setPagarA] = useState(undefined);
  const [nombresCredencialesPagos, setNombresCredencialesPagos] = useState(undefined);
  const [despachoEspecial, setDespachoEspecial] = useState(false);
  const [altoMonto, setAltoMonto] = useState(false);
  const [abrirModalAgregarPago, setAbrirModalAgregarPago] = useState(false)
  const [irConfirmar, setIrConfirmar] = useState(false)
  const [errorFechaFactura, setErrorFechaFactura] = useState(false)
  const [cliente, setCliente] = useState({})
  const [editaSoloDocumento, setEditaSoloDocumento] = useState(false)
  const [loadingSend, setLoadingSend] = useState(false)

  const [isDuplicate, setIsDuplicate] = useState(false)

  const [error, setError] = useState({
    pagarA: false,
    // dirigidoA: false,
    // rut: false,
    // montoTotal: false,
    // banco: false,
    // nroCuenta: false,
    cod_analisis: false,
    cod_analisis_pagar: false
  })

  const handleChange = (e) => {
    setTraspaso(e)
}

  const [state, setState] = useState({
    pagarA: '',
    // dirigidoA: '',
    montoTotal: '',
    altoMonto: false,
    rut: '',
    banco: '',
    nroCuenta: '',
    estado: 'Pendiente',
    cod_analisis: '',
    cod_analisis_pagar: '',
    comentario: '',
  });

  // FUNCTION
  function setSorted(nombre) {
    const isAsc = ordenarPor === nombre && orden === 'asc';
    setOrden(isAsc ? 'desc' : 'asc');
    setOrdenarPor(nombre);
  }

  useEffect(() => {

    if (show && dataSolicitud) {
      setState({
        pagarA: dataSolicitud.pagar,
        // dirigidoA: '',
        montoTotal: dataSolicitud.monto_total,
        rut: dataSolicitud.rut,
        banco: dataSolicitud.banco,
        nroCuenta: dataSolicitud.num_cuenta,
        estado: dataSolicitud.estado,
        cod_analisis: dataSolicitud.cod_analisis,
        cod_analisis_pagar: dataSolicitud.cod_analisis_pagar
      })
      setPagos(dataSolicitud.detalle);
    }
  }, [show]);

  
  // EFFECT
  useEffect(() => {
    if (
      state.pagarA &&
      // state.dirigidoA &&
      // state.montoTotal &&
      // state.rut &&
      // state.banco &&
      // state.nroCuenta
      state.cod_analisis &&
      state.cod_analisis_pagar
    ) {
      setNoAdd(false);
    } else {
      setNoAdd(true);
    }

    if (pagos.length > 0) {
      let nuevoTotal = 0;
      pagos.forEach(pago => {
        // Seteamos el monto total mostrado al final del listado de pagos.
        if (pago.monto) {
          const montoSinPuntos = parseInt(pago.monto.toString().split('.').join(''));
          nuevoTotal = nuevoTotal + montoSinPuntos;
        }
      })
      pagos.every(pago => {
        // Bloqueamos el boton Confirmar si se cumple alguna condiciÃ³n.
        let bloqueado = true
        if (!pago.numero_despacho || pago.numero_despacho === '') {
          bloqueado = false
        }
        if (!pago.nombreCliente || pago.nombreCliente === '' || pago.nombreCliente === 'No Encontrado') {
          bloqueado = false
        }
        if (!pago.tipo_solicitud || pago.tipo_solicitud === '') {
          bloqueado = false
        }
        if (!pago.cod_factura || pago.cod_factura === '') {
          bloqueado = false
        }
        if (!pago.num_factura || pago.num_factura === '') {
          bloqueado = false
        }
        if (!pago.fecha_factura || pago.fecha_factura === '') {
          bloqueado = false
        }
        if (!pago.monto || pago.monto === '') {
          bloqueado = false
        }
        if (!pago.documento || pago.documento === '') {
          bloqueado = false
        }
        if (bloqueado === false) {
          setNoConfirmar(true);
          return false;
        } else {
          setNoConfirmar(false);
        }
        return true;
      })

      setTotal(nuevoTotal);
      // const totalSinPuntos = parseInt(state.montoTotal.split('.').join(''));

      if (nuevoTotal > 0) {
        setError({ ...error, montoTotal: false });
      } else {
        setError({ ...error, montoTotal: true });
        setNoConfirmar(true);
      }

      if (errorFechaFactura) setNoConfirmar(true)
    } else {
      setNoConfirmar(true);
    }
  }, [pagos, state]);

  function closeModal(event, reason) {
    // Evitamos que cierre el modal si hace click fuera de Ã©l
    if (reason === 'backdropClick') {
    } else {
      Swal.fire({
        icon: 'warning',
        title: 'Cerrar ventana',
        text: 'Toda la informaciÃ³n ingresada serÃ¡ eliminada. Â¿Desea cerrar?',
        showConfirmButton: true,
        confirmButtonText: 'Continuar la solicitud',
        confirmButtonColor: '#00AB55',
        showDenyButton: true,
        denyButtonText: 'Si, cerrar',
      }).then(res => {
        if (res.isDenied) {
          setShow(false);
          borrarDatos();
          setDespachoEspecial(false);
        }
        ;
      });
    }
    ;
  };

  async function actualizarSolicitud() {
      try {
        setNoConfirmar(true);
        setLoadingSend(true)
        // const totalSinPuntos = parseInt(state.montoTotal.split('.').join(''));
         const solicitud = {
          _id: dataSolicitud._id,
          num_comp_traspaso: traspaso,
          usuario: nombreUsuarioLogeado
        };
        //console.log(solicitud);
        const response = await clienteAxios.put('traspaso/asignar_numero_traspaso', solicitud);
        if (response.status === 200) {
          // setActualizarData(true)
          // activarRobot();
          cargarSolicitudes(false)
          Swal.fire({
            icon: 'success',
            title: 'Traspaso actualizado',
            text: 'El nro. de traspaso fue asignado manualmente con Ã©xito.'
          }).then(res => {
            if (res) {
              setShow(false);
              borrarDatos();
            }
          });
        } else if (response.status === 201) {
          Swal.fire({
            icon: 'error',
            title: 'Nro. Traspaso no actualizado',
            text: 'Ocurrio un error al intentar asignar el nro. traspaso. Intente nuevamente.',
          });
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Nro. Traspaso no actualizado',
            text:
              'Ocurrio un error al intentar asignar el nro. traspaso. Intente nuevamente.',
          });
        }
      } catch (error) {
        //console.log("ðŸš€ -> actualizarSolicitud -> error:", error)
        Swal.fire({
          icon: 'error',
          title: 'Ocurrio un error',
          text:
            'Lo sentimos, no hemos podido asignar el nro. de traspaso en estos momentos. Intente mÃ¡s tarde.',
        });
      } finally {
        setNoConfirmar(false);
        setLoadingSend(false)
      }
  }

  function borrarDatos() {
    setState({
      solicitadoPor: '',
      nombreSolicitante: '',
      pagarA: '',
      montoTotal: '',
      rut: '',
      banco: '',
      nroCuenta: '',
      cod_analisis: '',
      cod_analisis_pagar: '',
      comentario: '',
      altoMonto: false,
    });
    setError({
      pagarA: false,
      // rut: false,
      // montoTotal: false,
      // banco: false,
      // nroCuenta: false,
      cod_analisis: false,
      cod_analisis_pagar: false
    });
    setPagos([]);
    setTotal(undefined);
    setErrorFechaFactura(false);
  }

  return (
    <>
    <Fragment>
      <LightTooltip title='Asigna el nro. de traspaso.'>
        <IconButton
          sx={{
            "& :hover": {
              transition: 'ease-out 0.3s',
              color: '#00AB55'
            }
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
                                <Typography>Asigne el nro de traspaso proporcionado en SIGAD</Typography>
                            </Grid>
                            <Grid item xs={12} md={12} sx={{ mt: 4, mb: 2 }}>
                                <Typography>Beneficiario:</Typography>
                            </Grid>
                            <Grid item xs={12} md={12}>
                                <Typography>{dataSolicitud?.pagar}</Typography>
                            </Grid>
                            <Grid item xs={12} md={12} sx={{ mt: 4, mb: 2 }}>
                                <Typography>Monto a pagar:</Typography>
                            </Grid>
                            <Grid item xs={12} md={12}>
                                <Typography> $ {dataSolicitud?.monto_total?.toLocaleString()}</Typography>
                            </Grid>
                            <Grid item xs={12} md={12} sx={{ mt: 4, mb: 2 }}>
                                <Typography>Para continuar ingrese el nro. de Traspaso</Typography>
                            </Grid>

                            <Grid item xs={12} md={12}>
                                <TextField
                                    sx={{ width: '100%' }}
                                    variant='outlined'
                                    size={'small'}
                                    label={'Nro. Traspaso'}
                                    value={traspaso}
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
                                disabled={loading || !traspaso}
                                onClick={() => actualizarSolicitud()}
                            >
                                Asignar nro. Traspaso
                            </Button>
                        </Grid>
                    </Grid>
                </Modal>
      </ThemeProvider>
    </Fragment>
    </>
  );
}

export default ActualizarSolicitudTraspasoManual;


export const sxInputMui = {
  border: '1px solid #C4C4C4',
  borderRadius: '3px',
  width: '100%',
  height: '36px',
  pl: 1,
  pr: 1
}

export const sxInputMuiBordeRojo = {
  border: '1px solid #FF0000',
  borderRadius: '3px',
  width: '100%',
  height: '36px',
  pl: 1,
  pr: 1
}

