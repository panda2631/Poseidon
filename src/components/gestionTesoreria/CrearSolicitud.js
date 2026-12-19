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
} from '@mui/material';
import { LoadingButton } from '@mui/lab';
import { CloseRounded } from '@mui/icons-material';
import { Checkbox, FormControlLabel } from '@mui/material';

//ConexiÃ³n
import clienteAxios, { cloudEndpoint } from '@/config/axios';
import clienteAxiosCloud from '@/config/axiosCloud';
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



function CrearSolicitud({ setActualizarData, cargarSolicitudes }) {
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
    { title: 'Despacho *', props: {}, key: 'despacho' },
    { title: 'Cliente *', props: {}, key: 'cliente' },
    { title: 'Concepto *', props: {}, key: 'concepto' },
    { title: 'Cod. factura *', props: {}, key: 'cod_factura' },
    { title: 'Nro. factura', props: {}, key: 'nro_factura' },
    { title: 'Fecha factura', props: {}, key: 'fecha_factura' },
    { title: 'Monto *', props: {}, key: 'monto' },
    { title: 'Documento', props: {}, key: 'documento' },
    { title: '', props: {}, key: 'eliminar' },
    { title: '', props: {}, key: 'alerta' },
  ];


  // USE-STATE
  const [total, setTotal] = useState(undefined);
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
  const [loadingSend, setLoadingSend] = useState(false)
  const [validacion, setValidacion] = useState({})

  const [isDuplicate, setIsDuplicate] = useState(false)

  const [error, setError] = useState({
    pagarA: false,
    dirigidoA: false,
    rut: false,
    montoTotal: false,
    banco: false,
    nroCuenta: false,
    numFactura: false
  })

  const [state, setState] = useState({
    pagarA: '',
    dirigidoA: '',
    montoTotal: '',
    altoMonto: false,
    rut: '',
    banco: '',
    nroCuenta: '',
    comentario: '',
    comentarioExtra: ''
  });

  const verificaDuplicidad = (arr) => {
    const values = arr.map(obj => {
      return obj.num_factura;
    })

    const hasDuplicates = values.filter((element) => element).some((item, index) => {
      return values.indexOf(item) !== index;
    });

    return hasDuplicates;
  }


  // EFFECT
  useEffect(() => {
    if (
      state.pagarA &&
      state.dirigidoA &&
      state.montoTotal &&
      state.rut &&
      state.banco &&
      state.nroCuenta
    ) {
      setNoAdd(false);
    } else {
      setNoAdd(true);
    }
    let validacionTmp = {}

    if (pagos.length > 0) {
      let nuevoTotal = 0;
      pagos.forEach(pago => {
        // Seteamos el monto total mostrado al final del listado de pagos.
        if (pago.monto) {
          const montoSinPuntos = parseInt(pago.monto.split('.').join(''));
          nuevoTotal = nuevoTotal + montoSinPuntos;
        }
      })
      pagos.every((pago, index) => {
        // Bloqueamos el boton Confirmar si se cumple alguna condiciÃ³n.
        let bloqueado = true
        if (!pago.numero_despacho || pago.numero_despacho === '') {
          bloqueado = false
          validacionTmp = { ...validacionTmp, name: 'numero_despacho', message: 'Despacho es requerido' }
        }
        else if (!pago.nombreCliente || pago.nombreCliente === '' || pago.nombreCliente === 'No Encontrado') {
          bloqueado = false
          validacionTmp = { ...validacionTmp, name: 'nombreCliente', message: 'Cliente es requerido' }
        }
        else if (!pago.tipo_solicitud || pago.tipo_solicitud === '') {
          bloqueado = false
          validacionTmp = { ...validacionTmp, name: 'tipo_solicitud', message: 'Concepto es requerido' }
        }
        else if (!pago.cod_factura || pago.cod_factura === '') {
          bloqueado = false
          validacionTmp = { ...validacionTmp, name: 'cod_factura', message: 'Cod. factura es requerido' }
        }
        else if (!pago.monto || pago.monto === '') {
          bloqueado = false
          validacionTmp = { ...validacionTmp, name: 'monto', message: 'Monto es requerido' }
        }
        if (bloqueado === false) {
          setNoConfirmar(true);
          validacionTmp = { ...validacionTmp, idx: index }
          setValidacion(validacionTmp)
          return false;
        } else {
          setNoConfirmar(false);
          setValidacion(validacionTmp)
        }
        return true;
      });

      setTotal(nuevoTotal);
      const totalSinPuntos = parseInt(state.montoTotal.split('.').join(''));
      const errorNumFactura = verificaDuplicidad(pagos)

      if ((nuevoTotal === 0 || nuevoTotal === totalSinPuntos)) {
        setError({ ...error, montoTotal: false, numFactura: errorNumFactura });
      } else {
        setError({ ...error, montoTotal: true, numFactura: errorNumFactura });
        setNoConfirmar(true);
      }

      //if (errorNumFactura) setNoConfirmar(true)
      if (errorFechaFactura) setNoConfirmar(true)
    } else {
      setNoConfirmar(true);
    }
  }, [pagos, state]);

  useEffect(() => {
    async function getInfoPagarA() {
      const responsePago = await clienteAxiosCloud.get('/beneficiario');
      if (responsePago.status === 200) {
        const opcionesHabilitadas = responsePago.data.filter(el => (el.status && el.habilitado))
        if (opcionesHabilitadas)
          setPagarA(opcionesHabilitadas)
      }
    }

    async function getNombresCredencialesPago() {
      const responseNombreCredencialesPagos = await clienteAxios.post('/credenciales_pagos/find_names');
      if (responseNombreCredencialesPagos.status === 200)
        setNombresCredencialesPagos(responseNombreCredencialesPagos.data);
    }

    if (show === true) {
      getInfoPagarA();
      getNombresCredencialesPago();
    }
  }, [show]);


  useEffect(() => {
    //Salta al btn confirmar luego de presionar Enter en input monto del Listado de pagos
    if (irConfirmar) {
      const el = document.getElementById('btnConfirmar')
      el.focus()
    }
  }, [irConfirmar])


  // FUNCTION
  function setSorted(nombre) {
    const isAsc = ordenarPor === nombre && orden === 'asc';
    setOrden(isAsc ? 'desc' : 'asc');
    setOrdenarPor(nombre);
  }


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
      habilitado: true,
      validado: false,
      key: pagos.length + 1
    };
    setPagos([...pagos, nuevoPago]);
  };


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


  function handleChange(variable, value) {
    if (variable === 'dirigidoA' && value) {
      const dirigidoA = `${value.nombres} ${value.apellidos}`;
      setState({ ...state, dirigidoA: dirigidoA });
      return;
    }

    if (variable === 'comentario' && !esAlfanumerico(value)) return
    //if (variable === 'comentarioExtra' && true) return

    if (variable === 'rut' && value?.length > 7) {
      // Formateamos el rut sÃ³lo cuando tiene mÃ¡s de 7 nÃºmeros si no el guiÃ³n se posiciona mal.
      if (value.length > 10) return;
      const rutFormateado = formatearRut(value, 'GUION');
      setState({ ...state, rut: rutFormateado });
      return;
    }

    if (
      variable === 'pagarA' ||
      variable === 'rut' ||
      variable === 'nroCuenta'
    ) {
      if (value) {
        setState({
          ...state,
          pagarA: value.nombre,
          rut: value.rut,
          banco: value.banco,
          nroCuenta: value.num_cuenta,
          id_beneficiario: value._id
        });

        let count = 0

        // Comprobar si tiene mÃ¡s de una ocurrencia
        pagarA?.map(obj => obj.alias === value.alias ? count += 1 : console.log(count)) ?? console.log(count);

        (count > 1 ? setIsDuplicate(true) : setIsDuplicate(false))

      } else {
        // Si borran el valor seleccionado en PagarA se elimina todo lo demÃ¡s.
        setState({
          ...state,
          pagarA: '',
          rut: '',
          banco: '',
          nroCuenta: '',
        });
      }
    } else {
      setState({ ...state, [variable]: value });
    }
    ;
    validarDatosPagarA();
  };


  function validarDatosPagarA() {
    let result = true;
    let errores = {
      pagarA: false,
      dirigidoA: false,
      rut: false,
      montoTotal: false,
      nroCuenta: false
    };
    if (!checkIsNotEmpty(state.pagarA)) {
      errores.pagarA = true;
      result = false;
    }
    ;
    if (!checkIsNotEmpty(state.dirigidoA)) {
      errores.dirigidoA = true;
      result = false;
    }
    ;

    if (!checkIsNotEmpty(state.rut)) {
      errores.rut = true;
      result = false;
    }

    if (!checkIsNotEmpty(state.montoTotal) || (parseInt(state.montoTotal) !== total)) {
      errores.montoTotal = true;
      result = false;
    }
    ;
    if (!checkIsNotEmpty(state.nroCuenta)) {
      errores.nroCuenta = true;
      result = false;
    }
    ;

    if (!result) setNoConfirmar(true);
    setError({
      ...error,
      pagarA: errores.pagarA,
      dirigidoA: errores.dirigidoA,
      rut: errores.rut,
      montoTotal: errores.montoTotal,
      nroCuenta: errores.nroCuenta
    });
    return result;
  };

  //DESPACHO ESPECIAL
  const handleChangeConsiderar = (e) => {
    if (e.target.name === 'considerar_especial') {
      const check = e.target.checked
      setDespachoEspecial(check);
    }
    if (e.target.name === 'considerar_altoMonto') {
      setAltoMonto(e.target.checked);
    }
  }


  async function crearSolicitud() {
    if (validarDatosPagarA()) {
      try {
        setNoConfirmar(true);
        setLoadingSend(true)
        const totalSinPuntos = parseInt(state.montoTotal.split('.').join(''));
        let newPagos = [...pagos]
        // if(newPagos.filter((pago)=> pago.validado === false).length !== 0){
        //   Swal.fire({
        //     icon: 'error',
        //     title: 'Ocurrio un error',
        //     text:
        //       'No se puede crear solicitud si hay errores. Favor revise el formulario',
        //   });
        // setNoConfirmar(false);
        // return;
        //}
        let usuarioCreacion;
        if (apellidoUsuario.length > 0) {
          usuarioCreacion = `${nombreUsuario} ${apellidoUsuario}`
        } else {
          usuarioCreacion = `${nombreUsuario}`
        }
        await newPagos.map((item) => item.fecha_factura = (item.fecha_factura ? formatearFechaConGuionYYYYMMDD(item.fecha_factura) : null))
        //await newPagos.map((item) => delete item.validado);
        const solicitud = {
          usuario_creacion: usuarioCreacion,
          email_usuario_creacion: emailUsuario,
          usuario_id: idUsuario,
          id_beneficiario: state.id_beneficiario,
          dirigidoA: state.dirigidoA,
          pagar: state.pagarA,
          rut: state.rut,
          banco: state.banco,
          habilitado: true,
          num_cuenta: state.nroCuenta,
          comentario: state.comentario,
          comentario_extra: state.comentarioExtra,
          monto_total: totalSinPuntos,
          estado: 'Pendiente',
          encolado: false,
          detalle: newPagos,
          altoMonto: altoMonto,
          desp_especial: despachoEspecial
        };
        //const response = await clienteAxios.post('pagos', solicitud);
        const response = await clienteAxios.post(cloudEndpoint('/pagos/v2/create'), solicitud);
        if (response.status === 200) {
          if (response.data.status === 404) {
            Swal.fire({
              icon: 'warning',
              title: 'Duplicados',
              text: 'Ya existe una solicitud de pago con estos valores y despachos.',
              confirmButtonText: 'Si, continuar',
              confirmButtonColor: '#00AB55',
              showCancelButton: true,
              cancelButtonText: 'Cancelar'
            }).then(respuesta => respuesta.isConfirmed && crearSolicitudDuplicada())
            return;
          } else {
            // setActualizarData(true)
            cargarSolicitudes(false)
            Swal.fire({
              icon: 'success',
              title: 'Solicitud Enviada',
              text: 'La solicitud de pago fue creada con Ã©xito.',
            }).then(res => {
              if (res) {
                setShow(false);
                borrarDatos();
              }
            });
          }
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Solicitud No Enviada',
            text:
              'Ocurrio un error al intentar agregar la solicitud. Intente nuevamente.',
          });
        }
      } catch (error) {
        Swal.fire({
          icon: 'error',
          title: 'Ocurrio un error',
          text:
            'Lo sentimos, no hemos podido ingresar la solicitud en estos momentos. Intente mÃ¡s tarde.',
        });
      } finally {
        setNoConfirmar(false);
        setLoadingSend(false)
      }
    }
  }


  async function crearSolicitudDuplicada() {

    let usuarioCreacion;
    if (apellidoUsuario.length > 0) {
      usuarioCreacion = `${nombreUsuario} ${apellidoUsuario}`
    } else {
      usuarioCreacion = `${nombreUsuario}`
    }
    const totalSinPuntos = parseInt(state.montoTotal.split('.').join(''));
    const solicitud = {
      usuario_creacion: usuarioCreacion,
      email_usuario_creacion: emailUsuario,
      id_beneficiario: state.id_beneficiario,
      usuario_id: idUsuario,
      dirigidoA: state.dirigidoA,
      pagar: state.pagarA,
      rut: state.rut,
      banco: state.banco,
      habilitado: true,
      num_cuenta: state.nroCuenta,
      comentario: state.comentario,
      comentario_extra: state.comentarioExtra,
      monto_total: totalSinPuntos,
      estado: 'Pendiente',
      encolado: false,
      detalle: pagos,
      altoMonto: altoMonto,
      autorizado: true,
    };
    try {
      const response = await clienteAxios.post(cloudEndpoint('/pagos/v2/create'), solicitud);
      if (response.status === 200) {
        cargarSolicitudes(false)
        Swal.fire({
          icon: 'success',
          title: 'Solicitud Enviada',
          text: 'La solicitud de pago fue creada con Ã©xito.',
        }).then(res => {
          if (res) {
            setShow(false);
            borrarDatos();
          }
        });
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Solicitud No Enviada',
          text:
            'Ocurrio un error al intentar agregar la solicitud. Intente nuevamente.',
        });
      }
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Ocurrio un error',
        text:
          'Lo sentimos, no hemos podido ingresar la solicitud en estos momentos. Intente mÃ¡s tarde.',
      });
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
      comentario: '',
      comentarioExtra: '',
      altoMonto: false,
    });
    setError({
      pagarA: false,
      rut: false,
      montoTotal: false,
      banco: false,
      nroCuenta: false,
      numFactura: false
    });
    setDespachoEspecial(false)
    setPagos([]);
    setTotal(undefined);
    setErrorFechaFactura(false);
  }


  const handlerEnter = (event, idInput) => {
    const focusPagarA = idInput === 'pagarInput' || idInput === 'rut' || idInput === 'nroCuenta'
    const valuePagarA = state.pagarA !== '' || state.rut !== '' || state.montoTotal !== ''

    if (event.key.toLowerCase() === 'enter') {
      if (idInput === 'buttonAgregar') {
        setAbrirModalAgregarPago(true)
      } else if ((focusPagarA && valuePagarA)) {
        const el = document.getElementById('montoInput')
        el.focus()
      } else {
        const el = document.getElementById(idInput)
        el.focus()
      }
    }
  }


  return (
    <Fragment>
      <Button
        variant='contained'
        sx={{ height: 40 }}
        onClick={() => setShow(true)}
      >
        Crear Solicitud
      </Button>
      <ThemeProvider theme={theme}>

        <Modal open={show} onClose={closeModal} disableEscapeKeyDown>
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

            }}
          >
            <Grid
              item
              xs={11}
              sx={{ borderBottom: '1px solid #E6E9EC', pb: 2, mb: 2 }}
            >
              <Typography variant='h6' sx={{ color: '#00AB55' }}>Crear Solicitud</Typography>
            </Grid>
            <Grid
              item
              xs={1}
              align='right'
              sx={{ borderBottom: '1px solid #E6E9EC', pb: 2, mb: 2 }}
            >
              <CloseRounded sx={{ cursor: 'pointer' }} onClick={closeModal} />
            </Grid>

            <Grid item xs={2} />
            <Grid item xs={4}>
              <Grid container spacing={1}>
                <Grid item xs={3}>
                  <Typography>Solicitado por</Typography>
                </Grid>
                <Grid item xs={9}>
                  <Input
                    type='text'
                    disabled
                    disableUnderline
                    sx={sxInputMui}
                    value={`${nombreUsuario} ${apellidoUsuario}`}
                  />
                </Grid>

                <Grid item xs={3}>
                  <Typography color={error.dirigidoA ? 'error' : 'default'}>Solicitud para *</Typography>
                </Grid>
                <Grid item xs={9}>
                  <Autocomplete
                    onKeyDown={e => handlerEnter(e, 'pagarInput')}
                    options={nombresCredencialesPagos ?? []}
                    inputValue={state.dirigidoA}
                    onChange={(_, value) => handleChange('dirigidoA', value)}
                    onInputChange={(_, value) => setState({ ...state, dirigidoA: value })}
                    getOptionLabel={option => `${option.nombres} ${option.apellidos}`}
                    renderInput={params => (
                      <TextField
                        {...params}
                        variant='outlined'
                        color='success'
                        size='small'
                        label='Seleccionar'
                      />
                    )}
                  />
                </Grid>

                <Grid item xs={3}>
                  <Typography color={error.pagarA ? 'error' : 'default'}>Pagar a *</Typography>
                </Grid>
                <Grid item xs={9}>
                  <Autocomplete
                    onKeyDown={e => handlerEnter(e, 'rut')}
                    id='pagarInput'
                    options={pagarA ?? []}
                    renderOption={(props, option) => {
                      return (
                        <li {...props} key={option._id}>{`${option.nombre} // ${option.alias}`}</li>
                      )
                    }}
                    inputValue={state.pagarA}
                    onChange={(_, value) => handleChange('pagarA', value)}
                    onInputChange={(_, value) =>
                      setState({ ...state, pagarA: value })
                    }
                    getOptionLabel={option =>
                      `${option.nombre} // ${option.alias}`
                    }
                    renderInput={params => (
                      <TextField
                        {...params}
                        variant='outlined'
                        color='success'
                        size='small'
                        label='Seleccionar'
                      />
                    )}
                  />
                </Grid>

                <Grid item xs={3}>
                  <Typography color={error.rut ? 'error' : 'default'}>Rut *</Typography>
                </Grid>
                <Grid item xs={9}>
                  <Autocomplete
                    clearOnBlur={false}
                    id='rut'
                    onKeyDown={e => handlerEnter(e, 'nroCuenta')}
                    onKeyPress={e => tipeoRutSinPuntos(e)}
                    options={pagarA ?? []}
                    renderOption={(props, option) => {
                      return (
                        <li {...props} key={option._id}>{option.rut}</li>
                      )
                    }}
                    getOptionLabel={option => option.rut}
                    inputValue={state.rut}
                    onChange={(_, value) => handleChange('rut', value)}
                    onInputChange={(_, value) => setState({ ...state, rut: value })}
                    renderInput={params => (
                      <TextField
                        {...params}
                        variant='outlined'
                        color='success'
                        size='small'
                        label='XXXXXXXX-X'
                      />
                    )}
                  />
                </Grid>
              </Grid>
            </Grid>

            <Grid item xs={4} pl={6}>
              <Grid container spacing={1}>
                <Grid item xs={3}>
                  <Typography color={error.banco ? 'error' : 'default'}>Banco</Typography>
                </Grid>
                <Grid item xs={9}>
                  <Input
                    type='text'
                    disabled
                    disableUnderline
                    sx={sxInputMui}
                    value={state.banco}
                  />
                </Grid>

                <Grid item xs={3}>
                  <Typography color={error.nroCuenta ? 'error' : 'default'}>Nro. cuenta *</Typography>
                </Grid>
                <Grid item xs={9}>
                  <Autocomplete
                    clearOnBlur={false}
                    id='nroCuenta'
                    onKeyDown={e => handlerEnter(e, 'montoInput')}
                    onKeyPress={e => tipeoSoloNumero(e)}
                    options={pagarA ?? []}
                    renderOption={(props, option) => {
                      return (
                        <li {...props} key={option._id}>{option.num_cuenta}</li>
                      )
                    }}
                    getOptionLabel={option => option.num_cuenta}
                    inputValue={state.nroCuenta}
                    onChange={(_, value) => handleChange('nroCuenta', value)}
                    onInputChange={(_, value) =>
                      setState({ ...state, nroCuenta: value })
                    }
                    renderInput={params => (
                      <TextField
                        {...params}
                        label='Seleccionar'
                        variant='outlined'
                        size='small'
                        color='success'
                      />
                    )}
                  />
                  {
                    isDuplicate &&
                    <Alert severity="info">Existe mÃ¡s de un nÃºmero de cuenta</Alert>
                  }
                </Grid>

                <Grid item xs={3}>
                  <Typography color={error.montoTotal ? 'error' : 'default'}>Monto total *</Typography>
                </Grid>
                <Grid item xs={9}>
                  <Input
                    id='montoInput'
                    onKeyDown={e => handlerEnter(e, 'comentarioInput')}
                    type='text'
                    disableUnderline
                    sx={sxInputMui}
                    value={state.montoTotal}
                    // value={addCommas(removeNonNumeric(state.montoTotal))}
                    onChange={e => handleChange('montoTotal', e.target.value)}
                  />
                </Grid>

                <Grid item xs={3}>
                  <Typography>Comentario</Typography>
                </Grid>
                <Grid item xs={9}>
                  <TextareaAutosize
                    id='comentarioInput'
                    maxRows={2}
                    maxLength={50}
                    sx={{ borderRadius: '3px !important' }}
                    placeholder='Opcional'
                    value={state.comentario.substring(0, 50)}
                    onKeyDown={(e) => handlerEnter(e, 'buttonAgregar')}
                    onChange={(event) => handleChange('comentario', validAlfanumerico(event.target.value))}
                  />
                  <ModalAgregarPago
                    abrirModal={abrirModalAgregarPago}
                    setAbrirModalAgregarPago={setAbrirModalAgregarPago}
                    pagos={pagos}
                    setPagos={setPagos}
                    despachoEspecial={despachoEspecial}
                    setDespachoEspecial={setDespachoEspecial}
                  />
                </Grid>
                <Grid item xs={3}>
                  <Typography>Comentario Adicional</Typography>
                </Grid>
                <Grid item xs={9}>
                  <TextareaAutosize
                    id='comentarioExtraInput'
                    maxRows={2}
                    maxLength={500}
                    sx={{ borderRadius: '3px !important' }}
                    placeholder='Opcional'
                    value={state.comentarioExtra.substring(0, 500)}
                    onKeyDown={(e) => handlerEnter(e, 'buttonAgregar')}
                    onChange={(event) => handleChange('comentarioExtra', event.target.value)}
                  />
                </Grid>
              </Grid>
            </Grid>
            <Grid item xs={2} />

            <Grid item xs={10}>
              <Typography variant='h6'>Lista de Pagos</Typography>
            </Grid>

            <LightTooltip
              title={
                "Para 'Agregar un Pago' debe completar todos los campos requeridos (*)"
              }
            >
              <Grid item xs={2} align='right' onMouseOver={validarDatosPagarA}>
                <Button
                  id='buttonAgregar'
                  variant='contained'
                  color='success'
                  sx={{ height: '30px', color: '#FFF', textTransform: 'none' }}
                  onClick={handleAddPago}
                  disabled={noAdd}
                >
                  Agregar
                </Button>
              </Grid>
            </LightTooltip>

            <Grid
              container
              gap={4}
              disabled={noAdd}
              sx={noAdd && { display: 'none' }}
            >
              <Grid
                item
              >
                <LightTooltip
                  title={
                    'Al activar esta opcion podras seleccionar cualquier cliente al despacho seleccionado'
                  }
                >
                  <FormControlLabel
                    sx={{ font: 'bold' }}
                    label='Despacho especial'
                    control={
                      <Checkbox
                        id='despachoEspecial'
                        name='considerar_especial'
                        color='primary'
                        checked={despachoEspecial}
                        onChange={handleChangeConsiderar}
                      // onKeyDown={(e) => handlerEnter(e, 'listadoPagos')}
                      />
                    }
                  />
                </LightTooltip>
              </Grid>
              <Grid item>
                <LightTooltip
                  title={
                    'Al activar esta opcion el pago se considerara como Alto Monto'
                  }
                >
                  <FormControlLabel
                    sx={{ font: 'bold' }}
                    label='Alto monto'
                    control={
                      <Checkbox
                        name='considerar_altoMonto'
                        color='primary'
                        checked={altoMonto}
                        onChange={handleChangeConsiderar}
                      />
                    }
                  />
                </LightTooltip>
              </Grid>

            </Grid>

            <Grid
              item
              xs={12}
              sx={{ backgroundColor: '#FFF', borderRadius: '8px' }}
            >
              <TableContainer sx={{ maxHeight: '300px' }}>
                <Table stickyHeader aria-label="sticky table">
                  <TableHead sx={{ backgroundColor: '#efefef' }}>
                    <TableRow>
                      {headersListaPago.map(header => (
                        <TableCell {...header.props} key={header.key} sx={{ py: 1 }}>
                          {header.title}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody sx={noAdd ? { display: 'none' } : {}}>
                    {pagos.length > 0 ? (
                      pagos.map((pago, index) => (
                        <RowPago
                          despachoEspecial={despachoEspecial}
                          pago={pago}
                          setPagos={setPagos}
                          pagos={pagos}
                          infoCabecera={state}
                          index={index}
                          key={pago.key}
                          setIrConfirmar={setIrConfirmar}
                          errorFechaFactura={errorFechaFactura}
                          setErrorFechaFactura={setErrorFechaFactura}
                          nombreUsuarioLogeado={nombreUsuarioLogeado}
                          error={error}
                          setError={setError}
                          validacion={validacion}
                        />
                      ))
                    ) : (
                      <Typography ml={2} my={2}>
                        Por favor agregue un pago...
                      </Typography>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Grid>

            <Grid item xs={12} align='right' sx={{ pt: 2 }}>
              {(error.montoTotal && total) &&
                <Typography color='error'>
                  *La suma de los montos del listado debe coincidir con el valor de la secciÃ³n superior
                </Typography>
              }
              <Typography
                color={(error.montoTotal && total) && 'error'}
                sx={{ fontWeight: 'bold' }}
              >
                Suma Total: {total && total.toLocaleString()}
              </Typography>
            </Grid>
            <Grid item xs={12}>
              {pagos.filter((item) => item.mensaje).map((pago, index) =>
                <Typography key={`mensaje${index}`} color='error' style={{ textAlign: 'center' }}>
                  *Fila {(index + 1)}: {pago.mensaje}
                </Typography>
              )}
              {(error.numFactura) &&
                <Typography color='error' style={{ textAlign: 'center' }}>
                  *Se encontraron facturas duplicadas en la lista de pagos.
                </Typography>
              }
            </Grid>
            <Grid item xs={12} align='center' onMouseOver={validarDatosPagarA}>
              <LightTooltip title='Complete los campos requeridos (*) para confirmar.'>
                <Button
                  id='btnConfirmar'
                  variant='contained'
                  color='success'
                  sx={{ height: '30px', mt: 1, color: '#FFF', textTransform: 'none' }}
                  loading={loadingSend}
                  disabled={noConfirmar}
                  onClick={crearSolicitud}
                  loadingPosition='start'
                >
                  Confirmar
                </Button>
              </LightTooltip>
            </Grid>
          </Grid>
        </Modal>
      </ThemeProvider>
    </Fragment>
  );
}

export default CrearSolicitud;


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


