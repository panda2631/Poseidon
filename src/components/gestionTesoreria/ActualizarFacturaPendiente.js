//React
import { useState, useEffect, Fragment } from 'react';

//ConexiÃ³n
import clienteAxios, { cloudEndpoint } from '@/config/axios';
import tenant from '@/tenants';

//Material-ui
import {
  Button,
  Grid,
  Modal,
  Typography,
  Table,
  TableContainer,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
  createTheme,
  ThemeProvider,
  Box,
  IconButton,
  MenuItem,
  TextareaAutosize
} from '@mui/material';
import { LoadingButton } from '@mui/lab';
import EditIcon from '@mui/icons-material/Edit';
import { CloseRounded } from '@mui/icons-material';

//Componentes
import RowEditarPago from './RowEditarPago';
import RowCuadreContable from './RowCuadreContable';
import LightTooltipComponent from '../Tooltip/LightTooltip';

//Complementos
import { validaEmail } from '@/utils/validaciones';
import { addCommas, removeNonNumeric } from '../../utils/validaciones'
import Swal from 'sweetalert2';
import './cssInputCorreo.css';


function ActualizarFacturaPendiente({ dataSolicitud, editarSolicitud, soloIcono, cargarSolicitudes, setActualizarInscripcion }) {
  const usuarioLogeado = JSON.parse(localStorage.UserLogged)
  const nombreUsuarioLogeado = `${usuarioLogeado.nombres} ${usuarioLogeado.apellidos}`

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
    { title: 'Nro. factura', props: {} },
    { title: 'Fecha factura', props: {} },
    { title: 'Monto *', props: {} },
    { title: 'Documento', props: {} },
    { title: '', props: {} },
  ];

  // useState
  const [total, setTotal] = useState(undefined);
  const [totalPagos, setTotalPagos] = useState(undefined);
  const [pagos, setPagos] = useState([]);
  const [show, setShow] = useState(false);
  const [noAdd, setNoAdd] = useState(true);
  const [noConfirmar, setNoConfirmar] = useState(true);
  const [correos, setCorreos] = useState([]);
  const [noPuedeEditar, setNoPuedeEditar] = useState(false)
  const [editaSoloDocumento, setEditaSoloDocumento] = useState(false)
  const [cuadresContables, setCuadresContables] = useState([])
  const [errorFechaFactura, setErrorFechaFactura] = useState(false)
  const [montoAjuste, setMontoAjuste] = useState(undefined)
  const [loadingSend, setLoadingSend] = useState(false)

  // const [orden, setOrden] = useState('asc');
  // const [ordenarPor, setOrdenarPor] = useState('');

  const [error, setError] = useState({
    pagarA: false,
    dirigidoA: false,
    rut: false,
    montoTotal: false,
    banco: false,
    nroCuenta: false,
    correo: undefined
  });

  const [state, setState] = useState({
    //State principal de donde obtenemos la data para confirmar la solicitud.
    solicitadoPor: '',
    nombreSolicitante: '',
    dirigidoA: '',
    pagarA: '',
    montoTotal: '',
    altoMonto: false,
    rut: '',
    banco: '',
    nroCuenta: '',
    comentario: '',
    comentarioExtra: '',
    mensaje: '',
  });


  useEffect(() => {
    if (
      state.pagarA &&
      state.montoTotal &&
      state.rut &&
      state.banco &&
      state.nroCuenta
    ) {
      setNoAdd(false);
    } else {
      setNoAdd(true);
    }

    let pagosConError = 0;
    let cuadresConError = 0

    if (pagos.length > 0) {
      //DETALLE DESPACHO <---------------------------------------
      let nuevoTotal = 0;
      pagos.forEach(pago => {
        // Seteamos el monto total mostrado al final del listado de pagos.
        if (pago.monto) {
          if (String(pago.monto).length > 3) {
            const montoSinPuntos = parseInt(String(pago.monto).split('.').join(''))
            nuevoTotal = nuevoTotal + montoSinPuntos
          } else {
            nuevoTotal = nuevoTotal + parseInt(pago.monto)
          }
        }
        ;
        // Bloqueamos el boton Confirmar si se cumple alguna condiciÃ³n.
        if (
          !pago.numero_despacho || pago.numero_despacho === '' ||
          !pago.nombreCliente || pago.nombreCliente === '' || pago.nombreCliente === 'No Encontrado' ||
          !pago.monto || pago.monto === '' ||
          !pago.tipo_solicitud || pago.tipo_solicitud === '' ||
          !pago.cod_factura || pago.cod_factura === ''
        ) {
          ++pagosConError;
        }

        //Si ingresa un nro factura debe ingresar la fecha
        if (pago.num_factura && pago.num_factura !== '') {
          if (!pago.fecha_factura || pago.fecha_factura === '') {
            ++pagosConError
          }
        }
      });
      let montoCuadres = 0;
      if (cuadresContables.length > 0) {
        //CUADRE CONTABLE <----------
        cuadresContables.forEach(element => {
          if (element.valor) {
            let valorSinPuntos = 0;
            if (element.valor.length > 3) {
              valorSinPuntos = parseInt(element.valor.split('.').join(''))
            } else {
              valorSinPuntos = parseInt(element.valor)
            }

            if (element.num_cuenta === '4301004' || element.num_cuenta === '2103011') {
              montoCuadres += valorSinPuntos;
            } else {
              montoCuadres -= valorSinPuntos;
            }

          } else {
            montoCuadres = +0;
          }

          if (!element.num_cuenta || element.num_cuenta === '' ||
            !element.cuenta || element.cuenta === '' || element.cuenta === 'Nro Cuenta ErrÃ³neo' ||
            !element.valor || element.valor === ''
            // !element.tipo_monto || element.tipo_monto === '' ||
            // !element.fecha || element.fecha === ''
          ) {
            ++cuadresConError;
          }

        })
      }
      montoCuadres = -montoCuadres;
      let nuevoTotalPagos = nuevoTotal;
      setTotalPagos(nuevoTotalPagos);
      nuevoTotal = nuevoTotal + montoCuadres;
      setMontoAjuste(montoCuadres)
      setTotal(nuevoTotal);

      if (pagosConError === 0 && cuadresConError === 0) {
        setNoConfirmar(false);
      } else {
        setNoConfirmar(true);
        return;
      }
      if (nuevoTotal === 0 || (nuevoTotal) === state.montoTotal) {
        setError({ ...error, montoTotal: false });
        setNoConfirmar(false);
      } else {
        setError({ ...error, montoTotal: true });
        setNoConfirmar(true);
      }

      if (errorFechaFactura) setNoConfirmar(true)
    } else {
      setNoConfirmar(true);
    }
    ;
  }, [pagos, state, cuadresContables]);


  useEffect(() => {
    if (show === true) {
      let defaultComent = '';
      let defaultMensaje = '';
      let numerosDespachos = [];
      if (dataSolicitud.detalle?.length > 0) {
        const pagos = dataSolicitud.detalle;
        if (pagos.length === 1) {
          defaultMensaje = `${pagos[0].nombreCliente} ${pagos[0].num_factura ?? ''}`;
        } else {
          defaultMensaje = 'Cancela factura varios';
        }
        ;
        if (dataSolicitud.comentario !== '') {
          defaultComent = dataSolicitud.comentario;
        } else {
          pagos.forEach(pago => {
            numerosDespachos.push(pago.numero_despacho);
          });
          if (numerosDespachos.length > 3) {
            numerosDespachos = numerosDespachos.slice(0, 3);
            defaultComent = `Despachos ${numerosDespachos}, otros`;
          } else {
            defaultComent = `Despacho ${numerosDespachos}`;
          }
        }
        ;
      }
      ;
      setState({
        ...state,
        nombreSolicitante: dataSolicitud.usuario_creacion,
        solicitadoPor: dataSolicitud._id,
        dirigidoA: dataSolicitud.dirigidoA,
        pagarA: dataSolicitud.pagar,
        rut: dataSolicitud.rut,
        montoTotal: dataSolicitud.monto_total,
        banco: dataSolicitud.banco,
        nroCuenta: dataSolicitud.num_cuenta,
        comentario: defaultComent,
        comentarioExtra: dataSolicitud.comentario_extra ? dataSolicitud.comentario_extra : "",
        mensaje: defaultMensaje,
      });
      let pagosTmp = dataSolicitud.detalle.map((item, idx) => ({ ...item, key: (idx + 1) }))
      setPagos(pagosTmp);
      setCuadresContables(dataSolicitud.cuadratura ?? []);
    }
    ;
  }, [show]);


  useEffect(() => {
    verificarCorreos();
  }, [correos]);



  // function
  function verificarCorreos() {
    if (correos.length > 0) {
      let errorCorreo = false;
      correos.forEach(correo => {
        if (!validaEmail(correo)) {
          errorCorreo = true;
          setCorreos(correos, correos.pop());
          setError({ ...error, correo: 'Correo invÃ¡lido. Por favor vuelva a ingresar el correo.' });
          return;
        }
        ;
      });
      if (correos.length > 5) {
        errorCorreo = true;
        setCorreos(correos, correos.pop());
        setError({ ...error, correo: 'Lo sentimos, por normas bancarias sÃ³lo se pueden ingresar 5 correos.' });
      }
      ;
      if (!errorCorreo) setError({ ...error, correo: undefined });
    } else
      setError({ ...error, correo: undefined });
  };


  function closeModal(_, reason) {
    // Evitamos que cierre el modal si hace click fuera de Ã©l
    if (reason === 'backdropClick') {
    } else {
      Swal.fire({
        icon: 'warning',
        title: 'Cerrar ventana',
        text: 'Todos los cambios realizados serÃ¡n eliminados. Â¿Desea cerrar?',
        showConfirmButton: true,
        confirmButtonText: 'Continuar editando',
        confirmButtonColor: '#00AB55',
        showDenyButton: true,
        denyButtonText: 'Si, cerrar',
      }).then(res => {
        if (res.isDenied) {
          setShow(false);
          borrarDatos();
        }
        ;
      });
    }
    ;
  };

  function keyDownModal(event) {
    if (event.key.toLowerCase() === "tab" || event.key.toLowerCase() === "enter") {
      event.stopPropagation();
    }
  }


  // async function botActivarProcesoSigad() {
  //   try {
  //     let objRobotSigad = {
  //       name: 'Proceso_sigad',
  //       robot_admin_id: "61952bf249778dccd528a5e0"
  //     };
  //     await clienteAxios.post(
  //       'https://southamerica-east1-workflow-back.cloudfunctions.net/robots/robots/start_process',
  //       objRobotSigad
  //     );
  //   } catch (error) {
  //     Swal.fire({
  //       icon: 'error',
  //       title: 'Error proceso de SIGAD',
  //       text: 'La ejecuciÃ³n del robot no se pudo activar. Por favor intente mÃ¡s tarde.'
  //     })
  //   }
  // }


  async function actualizarInformacion({ editarSIGAD = false }) {
    try {
      setNoConfirmar(true);
      setLoadingSend(true)
      let formatCuadres = [...cuadresContables].map((item) => {
        let valorString = typeof item.valor === 'string' ? item.valor : item.valor.toString()
        return { ...item, valor: parseInt(valorString.split('.').join('')) }
      })
      console.log(formatCuadres)
      let solicitud = {
        _id: dataSolicitud._id,
        dirigidoA: state.dirigidoA,
        pagar: state.pagarA,
        rut: state.rut,
        banco: state.banco,
        num_cuenta: state.nroCuenta,
        monto_total: state.montoTotal,
        comentario: state.comentario,
        comentario_extra: state.comentarioExtra ? state.comentarioExtra : "",
        detalle: pagos,
        cuadratura: formatCuadres,
        estado_sigad: dataSolicitud.num_comp_egreso !== '' ? 'Egr. Editado' : dataSolicitud.estado_sigad,
        usuario_responsable: nombreUsuarioLogeado,
        // usuario: nombreUsuarioLogeado,
        // encolado_sigad: true
      };

      if (!cargarSolicitudes) {
        solicitud = {
          _id: dataSolicitud._id,
          detalle: pagos,
          cuadratura: formatCuadres,
          usuario: nombreUsuarioLogeado
        };
      }
      let endpoint = cloudEndpoint('/pagos/v2/update');
      if (!cargarSolicitudes) { endpoint = cloudEndpoint('/pagos/v2/update_aprobacion') }
      const response = await clienteAxios.put(endpoint, solicitud);
      if (response.status === 200) {
        if (response.data.status === 404) {
          Swal.fire({
            icon: 'warning',
            title: 'Problemas al actualizar',
            text: 'La solicitud no se ha podido actualizar correctamente.'
          })
          return
        } else {
          Swal.fire({
            icon: 'success',
            title: 'Solicitud actualizada',
            text: 'La informaciÃ³n ingresada fue actualizada con Ã©xito.'
          }).then(res => {
            if (res) {
              setShow(false)
              borrarDatos()
              setActualizarInscripcion(true)
              // if (editarSIGAD) botActivarProcesoSigad()
            }
          })
        }
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Solicitud no actualizada',
          text: 'Ocurrio un error al intentar actualizar la solicitud. Intente nuevamente.',
        })
      }
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Ocurrio un error',
        text: 'Lo sentimos, no hemos podido actualizar la solicitud en estos momentos. Intente mÃ¡s tarde.',
      })
    } finally {
      setNoConfirmar(false);
      setLoadingSend(false)
    }
    if (cargarSolicitudes) { cargarSolicitudes(true) }
  }


  function borrarDatos() {
    setState({
      solicitadoPor: '',
      nombreSolicitante: '',
      pagarA: '',
      montoTotal: '',
      altoMonto: false,
      rut: '',
      banco: '',
      nroCuenta: '',
      comentario: '',
      comentarioExtra: '',
      mensaje: '',
    });
    setError({
      pagarA: false,
      rut: false,
      montoTotal: false,
      banco: false,
      nroCuenta: false,
      correo: false
    });
    setPagos([]);
    setCorreos([]);
    setTotal(undefined);
    setCuadresContables([])
  };


  function handleAddPago() {
    const nuevoPago = {
      numero_despacho: undefined,
      nombreCliente: undefined,
      tipo_solicitud: undefined,
      cod_factura: undefined,
      num_factura: undefined,
      fecha_factura: undefined,
      monto: '',
      documento: undefined,
      estado: 'Pendiente',
      key: pagos.length + 1
    };
    setPagos([...pagos, nuevoPago]);
  };


  function agregarCuadreContable() {
    // if (cuadresContables.length <= 0) {
    const cuadreContable = {
      num_cuenta: '',
      valor: '',
      cuenta: ''
      // fecha: '',
      // tipo_solicitud: ''
    };
    setCuadresContables([...cuadresContables, cuadreContable])
    // }
  }


  return (
    <Fragment>
      {
        editarSolicitud && !soloIcono
          ?
          <MenuItem
            sx={{ fontSize: 14 }}
            disabled={noPuedeEditar}
            onClick={() => setShow(true)}
          >
            Editar Egreso
          </MenuItem>
          :
          editarSolicitud && soloIcono
            ?
            <LightTooltipComponent
              title='Edita la informaciÃ³n de la solicitud.'
              placement={'top'}
              children={
                <IconButton
                  sx={{ '& :hover': { transition: 'ease-out 0.3s', color: '#00AB55' } }}
                  children={<EditIcon fontSize='small' />}
                  onClick={() => setShow(true)}
                />
              }
            />
            :
            <Button
              variant='outlined'
              onClick={() => setShow(true)}
              disabled={dataSolicitud?.estado !== 'Pendiente' && true}
            >
              Inscribir
            </Button>
      }
      <ThemeProvider theme={theme}>
        <Modal open={show} onClose={closeModal} disableEscapeKeyDown onKeyDown={keyDownModal}>
          <Grid
            container
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: '90%',
              bgcolor: 'background.paper',
              boxShadow: 24,
              p: 2,
              borderRadius: '8px',
              maxHeight: 720,
              overflowY: 'auto'
            }}
          >
            <Grid item xs={11} mb={2}>
              <Typography variant='h6' sx={{ color: '#00AB55' }}>
                Editar en PoseidÃ³n
              </Typography>
            </Grid>
            <Grid item xs={1} align='right'>
              <CloseRounded sx={{ cursor: 'pointer' }} onClick={closeModal} />
            </Grid>
            <Grid item xs={12} sx={{ borderBottom: '1px solid #E6E9EC', mb: 2, display: 'flex' }} />
            <Grid item xs={6}>
              <Box display='flex' mb={1}>
                <Typography fontWeight='bold' sx={{ mx: 2, flex: 0.2 }}>Solicitado por</Typography>
                <Typography sx={{ flex: 0.8 }}>{state.nombreSolicitante}</Typography>
              </Box>
              <Box display='flex' mb={1}>
                <Typography fontWeight='bold' sx={{ mx: 2, flex: 0.2 }}>Pagar a</Typography>
                <Typography sx={{ flex: 0.8 }}>{state.pagarA}</Typography>
              </Box>
              <Box display='flex' mb={1}>
                <Typography fontWeight='bold' sx={{ mx: 2, flex: 0.2 }}>Rut</Typography>
                <Typography sx={{ flex: 0.8 }}>{state.rut}</Typography>
              </Box>
              <Box display='flex' mb={1}>
                <Typography fontWeight='bold' sx={{ mx: 2, flex: 0.2 }}>Monto total</Typography>
                <Typography sx={{ flex: 0.8 }}>${addCommas(removeNonNumeric(state.montoTotal))}</Typography>
              </Box>
              <Box display='flex' mb={1}>
                <Typography fontWeight='bold' sx={{ mx: 2, flex: 0.2 }}>Mensaje</Typography>
                <Typography sx={{ flex: 0.8 }}>{state.mensaje.substring(0, 30)}</Typography>
              </Box>
            </Grid>

            <Grid item xs={6}>
              <Box display='flex' mb={1}>
                <Typography fontWeight='bold' sx={{ mx: 2, flex: 0.2 }}>Dirigido a</Typography>
                <Typography sx={{ flex: 0.8 }}>{state.dirigidoA}</Typography>
              </Box>
              <Box display='flex' mb={1}>
                <Typography fontWeight='bold' sx={{ mx: 2, flex: 0.2 }}>Banco</Typography>
                <Typography sx={{ flex: 0.8 }}>{state.banco}</Typography>
              </Box>
              <Box display='flex' mb={1}>
                <Typography fontWeight='bold' sx={{ mx: 2, flex: 0.2 }}>NÃºmero de cuenta</Typography>
                <Typography sx={{ flex: 0.8 }}>{state.nroCuenta}</Typography>
              </Box>
              {dataSolicitud?.num_comp_egreso &&
                <Box display='flex' mb={1}>
                  <Typography fontWeight='bold' sx={{ mx: 2, flex: 0.2 }}>NÃºmero de egreso</Typography>
                  <Typography sx={{ flex: 0.8 }}>{dataSolicitud.num_comp_egreso}</Typography>
                </Box>
              }
              <Box display='flex' mb={1}>
                <Typography fontWeight='bold' sx={{ mx: 2, flex: 0.2 }}>Comentario</Typography>
                <Typography sx={{ flex: 0.8 }}>{state.comentario.substring(0, 50)}</Typography>
              </Box>
              <Box display='flex' mb={1}>
                <Typography fontWeight='bold' sx={{ mx: 2, flex: 0.2 }}>Comentario Adicional</Typography>
                <Typography sx={{ flex: 0.8 }}>{dataSolicitud.comentario_extra}</Typography>
              </Box>
            </Grid>

            <Grid item xs={8} marginTop={3}>
              <Typography variant='h6'>Lista de Pagos</Typography>
            </Grid>

            <Grid item xs={4} marginTop={3} align='right'>
              {
                (!soloIcono && ['Terminado', 'Term. Manual'].includes(dataSolicitud.estado_sigad)) &&
                <Button
                  variant='contained'
                  color={'warning'}
                  sx={{ height: '30px', color: '#FFF', textTransform: 'none', mr: 1 }}
                  onClick={agregarCuadreContable}
                >
                  Agregar Cuadre Contable
                </Button>
              }

              <Button
                variant='contained'
                color='success'
                sx={{ height: '30px', color: '#FFF', textTransform: 'none' }}
                onClick={handleAddPago}
                disabled={noAdd}
              >
                Agregar Despacho
              </Button>
            </Grid>

            <Grid
              item
              xs={12}
              sx={{ backgroundColor: '#FFF', mt: 2, mb: 1, borderRadius: '8px' }}
            >
              <TableContainer sx={{ maxHeight: '300px' }}>
                <Table stickyHeader aria-label="sticky table">
                  <TableHead sx={{ backgroundColor: '#efefef' }}>
                    <TableRow>
                      {headersListaPago.map(header => (
                        <TableCell {...header.props} key={header.title} >
                          {header.title}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody sx={noAdd ? { display: 'none' } : {}}>
                    {pagos.length > 0
                      ?
                      pagos.map((pago, index) => (
                        <RowEditarPago
                          pago={pago}
                          setPagos={setPagos}
                          pagos={pagos}
                          index={index}
                          key={pago.key}
                          setEditaSoloDocumento={setEditaSoloDocumento}
                          errorFechaFactura={errorFechaFactura}
                          setErrorFechaFactura={setErrorFechaFactura}
                          nombreUsuarioLogeado={nombreUsuarioLogeado}
                        />
                      ))
                      :
                      <Typography ml={2} my={2}>Por favor agregue un pago...</Typography>
                    }
                  </TableBody>
                </Table>
              </TableContainer>
              {cuadresContables?.length > 0 &&
                <>
                  <Typography variant='h6' sx={{ mt: 2 }}>Cuadre Contable</Typography>
                  {cuadresContables.map((element, index) =>
                    <RowCuadreContable
                      key={index}
                      index={index}
                      cuadreContable={element}
                      cuadresContables={cuadresContables}
                      setCuadresContables={setCuadresContables}
                    />
                  )}
                </>
              }
            </Grid>

            <Grid item xs={12} align='right'>
              {(error.montoTotal && total) &&
                <Typography color='error'>
                  *La suma de los montos del listado debe coincidir con el valor de la secciÃ³n superior
                </Typography>
              }
              {cuadresContables.length > 0 &&
                <>
                  <Typography
                    color={(error.montoTotal && total) && 'error'}
                  >
                    Monto Total: {totalPagos && totalPagos.toLocaleString()}
                  </Typography>
                  <Typography
                    color={(error.montoTotal && total) && 'error'}
                  >
                    Ajustes: {montoAjuste ? montoAjuste.toLocaleString() : '-'}
                  </Typography>
                </>

              }
              <Typography
                color={(error.montoTotal && total) && 'error'}
                sx={{ fontWeight: 'bold' }}
              >
                Suma Total: {total && total.toLocaleString()}
              </Typography>
            </Grid>
            <Grid item xs={12} align='center'>
              <LightTooltipComponent
                title={'Solo actualiza la solicitud en PoseidÃ³n'}
                children={
                  <LoadingButton
                    variant='contained'
                    color='success'
                    loading={loadingSend}
                    sx={{ height: '30px', width: '220px', color: '#FFF', textTransform: 'none', fontWeight: 'bold' }}
                    disabled={noConfirmar}
                    onClick={actualizarInformacion}
                    loadingPosition='start'
                  >
                    Solo editar en PoseidÃ³n
                  </LoadingButton>
                }
              />
            </Grid>
            {/* <Grid item xs={6} align='center' >
              <LightTooltipComponent
                title={'Actualiza la solicitud en PoseidÃ³n y el SIGAD'}
                children={
                  <Button
                    variant='contained'
                    color='success'
                    sx={{ height: '30px', width: '220px', color: '#FFF', textTransform: 'none', fontWeight: 'bold' }}
                    disabled={noConfirmar}
                    onClick={() => actualizarInformacion({ editarSIGAD: true })}
                  >
                    Ejecutar BOT ediciÃ³n SIGAD
                  </Button>
                }
              />
            </Grid> */}
          </Grid>
        </Modal>
      </ThemeProvider>
    </Fragment>
  );
}

export default ActualizarFacturaPendiente;


export const sxInputMui = {
  border: '1px solid #C4C4C4',
  borderRadius: '3px',
  width: '100%',
  minHeight: '36px',
  pl: 1
}


