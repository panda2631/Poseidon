//React
import { useState, useEffect, Fragment } from 'react';
const TagsInput = ({ value = [], onChange, name, placeHolder }) => (
  <input
    name={name}
    placeholder={placeHolder}
    value={value.join(', ')}
    onChange={(e) => onChange(e.target.value.split(',').map((v) => v.trim()).filter(Boolean))}
  />
);

//Material-ui
import {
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
  IconButton,
  Checkbox,
  FormControlLabel
} from '@mui/material';

import { CloseRounded } from '@mui/icons-material';
import EditIcon from '@mui/icons-material/Edit';
import EditOffIcon from '@mui/icons-material/EditOff';

//ConexiÃ³n
import clienteAxios, { cloudEndpoint } from '@/config/axios';
import clienteAxiosCloud from '@/config/axiosCloud';
import tenant from '@/tenants';

//Componentes
import { LightTooltip } from '@/views/MiGestionViewV2/ModificarDespacho/modificarDespacho';
import RowEditarPago from './RowEditarPago';

//Complementos
import {
  tipeoRutSinPuntos,
  formatearRut,
  tipeoSoloNumero,
  validaEmail,
  checkIsNotEmpty,
  validAlfanumerico
} from '@/utils/validaciones';

import { getUsuarioLogeado } from '@/utils/getUsuarioLogeado';
import { addCommas, removeNonNumeric } from '../../utils/validaciones'
import Swal from 'sweetalert2';
import './cssInputCorreo.css';
import { formatearFechaConGuionYYYYMMDD } from '../GenericActions';



function ActualizarSolicitud({
  cargarSolicitudes,
  dataSolicitud,
  setActualizarInscripcion,
  editarSolicitud,
  type,
  isValidateAltoMonto
}) {

  const {
    nombres: nombreUsuario,
    apellidos: apellidoUsuario,
    email: emailUsuario,
    perfil: perfilUsuario,
  } = getUsuarioLogeado
  const nombreUsuarioLogeado = `${nombreUsuario} ${apellidoUsuario}`

  // const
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
  const [pagos, setPagos] = useState([]);
  //console.log("ðŸš€ -> pagos:", pagos)
  const [show, setShow] = useState(false);
  // const [orden, setOrden] = useState('asc');
  // const [ordenarPor, setOrdenarPor] = useState('');
  const [noAdd, setNoAdd] = useState(true);
  const [noConfirmar, setNoConfirmar] = useState(true);
  const [pagarA, setPagarA] = useState(undefined);
  const [correos, setCorreos] = useState([]);
  const [editar, setEditar] = useState(false);
  const [hoverEditar, setHoverEditar] = useState(false);
  const [esJefeContable, setEsJefeContable] = useState(false);
  const [nombresCredencialesPagos, setNombresCredencialesPagos] = useState(undefined);
  const [editaSoloDocumento, setEditaSoloDocumento] = useState(false)
  const [errorFechaFactura, setErrorFechaFactura] = useState(false)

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
    id_beneficiario: ''
  });

  const [stateEditar, setStateEditar] = useState({
    //SÃ³lo se utiliza cuando 'editar' esta en true.
    pagarA: '',
    rut: '',
    banco: '',
    nroCuenta: '',
    id_beneficiario: ''
  });


  // useEffect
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
    if (pagos.length > 0) {
      let nuevoTotal = 0;
      pagos.forEach(pago => {
        // Seteamos el monto total mostrado al final del listado de pagos.
        if (pago.monto) {
          if (pago.monto.length > 3) {
            const montoSinPuntos = parseInt(pago.monto.split('.').join(''))
            nuevoTotal = nuevoTotal + montoSinPuntos
          } else {
            nuevoTotal = nuevoTotal + parseInt(pago.monto)
          }
        }
        ;
        // Bloqueamos el boton Confirmar si se cumple alguna condiciÃ³n.
        if (
          !pago.numero_despacho ||
          pago.numero_despacho === '' ||
          !pago.nombreCliente ||
          pago.nombreCliente === '' ||
          pago.nombreCliente === 'No Encontrado' ||
          !pago.tipo_solicitud ||
          pago.tipo_solicitud === '' ||
          !pago.cod_factura ||
          type === 'pending' && !pago.num_factura ||
          pago.cod_factura === '' ||
          !pago.monto ||
          pago.monto === ''
        ) {
          ++pagosConError;
        }
      });
      if (pagosConError === 0) {
        setNoConfirmar(false);
      } else {
        setNoConfirmar(true);
      }
      setTotal(nuevoTotal);

      if (nuevoTotal === 0 || nuevoTotal === state.montoTotal) {
        //! Se bloqua el boton si los montos no son iguales
        setError({ ...error, montoTotal: false });
      } else {
        setError({ ...error, montoTotal: true });
        setNoConfirmar(true);
      }

      if (errorFechaFactura) setNoConfirmar(true)
    } else {
      setNoConfirmar(true);
    }
    ;
  }, [pagos, state]);


  useEffect(() => {
    async function getInfoPagarA() {
      const resp = await clienteAxiosCloud.get('/beneficiario');
      if (resp.status === 200) setPagarA(resp.data);
    };

    async function getNombresCredencialesPago() {
      const responseNombreCredencialesPagos = await clienteAxios.post('/credenciales_pagos/find_names');
      if (responseNombreCredencialesPagos.status === 200)
        setNombresCredencialesPagos(responseNombreCredencialesPagos.data);
    }

    if (show && dataSolicitud) {
      getInfoPagarA();
      getNombresCredencialesPago();
      let defaultComent = '';
      let defaultMensaje = '';
      let numerosDespachos = [];
      if (dataSolicitud.detalle?.length > 0) {
        const pagos = dataSolicitud.detalle;
        if (pagos.length === 1) {
          defaultMensaje = `${pagos[0].nombreCliente} ${pagos[0].num_factura ?? ''}`
        } else {
          defaultMensaje = 'Cancela factura varios'
        }
        ;
        if (dataSolicitud.comentario !== '') {
          defaultComent = dataSolicitud.comentario
        } else {
          pagos.forEach(pago => {
            numerosDespachos.push(pago.numero_despacho);
          });
          if (numerosDespachos.length > 3) {
            numerosDespachos = numerosDespachos.slice(0, 3);
            defaultComent = `Despachos ${numerosDespachos}, otros`
          } else {
            defaultComent = `Despacho ${numerosDespachos}`
          }
        }
        ;
      }
      //Quitamos todo caracter especial de comentario y mensaje autogenerado
      defaultComent = defaultComent.replace(/[^a-zA-Z0-9]/g, ' ')
      defaultMensaje = defaultMensaje.replace(/[^a-zA-Z]/g, ' ')

      setState({
        ...state,
        nombreSolicitante: dataSolicitud.usuario_creacion,
        solicitadoPor: dataSolicitud._id,
        // dirigidoA: dataSolicitud.dirigidoA,
        pagarA: dataSolicitud.pagar,
        rut: dataSolicitud.rut,
        montoTotal: dataSolicitud.monto_total,
        banco: dataSolicitud.banco,
        nroCuenta: dataSolicitud.num_cuenta,
        comentario: defaultComent,
        comentarioExtra: dataSolicitud.comentario_extra ? dataSolicitud.comentario_extra : "",
        mensaje: defaultMensaje,
        //id_beneficiario: dataSolicitud.id_beneficiario,
      });
      //console.log(dataSolicitud.detalle);
      let pagosTmp = dataSolicitud.detalle.map((item, idx) => ({ ...item, key: (idx + 1) }))
      setPagos(pagosTmp);

      const usuarioJefeContable = perfilUsuario.nombre === 'Jefe contable';
      if (usuarioJefeContable) setEsJefeContable(true);

      if (dataSolicitud.email_usuario_creacion === emailUsuario) {
        setCorreos([emailUsuario])
      }
      else {
        setCorreos([emailUsuario, dataSolicitud.email_usuario_creacion])
      }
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


  // function setSorted(nombre) {
  //   const isAsc = ordenarPor === nombre && orden === 'asc';
  //   setOrden(isAsc ? 'desc' : 'asc');
  //   setOrdenarPor(nombre);
  // }


  function closeModal(event, reason) {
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


  function handleChangeEditar(variable, value) {
    if (variable === 'rut' && value?.length > 7) {
      // Formateamos el rut sÃ³lo cuando tiene mÃ¡s de 7 nÃºmeros si no el guiÃ³n se posiciona mal.
      if (value.length > 10) return;
      const rutFormateado = formatearRut(value, 'GUION');
      setStateEditar({ ...stateEditar, rut: rutFormateado });
      return;
    }
    ;

    if (
      variable === 'pagarA' ||
      variable === 'rut' ||
      variable === 'nroCuenta'
    ) {
      if (value) {
        setStateEditar({
          ...state,
          pagarA: value.nombre,
          rut: value.rut,
          banco: value.banco,
          nroCuenta: value.num_cuenta,
          id_beneficiario: value._id
        });
      } else {
        // Si borran el valor seleccionado en PagarA se elimina todo lo demÃ¡s.
        setStateEditar({
          ...state,
          pagarA: '',
          rut: '',
          banco: '',
          nroCuenta: '',
        });
      }
      ;
    }
    ;
  };


  function handleChange(variable, value) {
    if (variable === 'montoTotal' && value !== '') {
      const totalSinPuntos = parseInt(value.split('.').join(''));
      setState({ ...state, montoTotal: totalSinPuntos });
    } else {
      setState({ ...state, [variable]: value });
    }
    ;
  };


  function actualizarDatos() {
    if (stateEditar.pagarA !== '' &&
      stateEditar.rut !== '' &&
      stateEditar.banco !== '' &&
      stateEditar.nroCuenta !== '') {
      setState({
        ...state,
        pagarA: stateEditar.pagarA,
        rut: stateEditar.rut,
        banco: stateEditar.banco,
        nroCuenta: stateEditar.nroCuenta,
        id_beneficiario: stateEditar.id_beneficiario,
      });
      setEditar(false);
      setHoverEditar(false);
      setStateEditar({
        pagarA: '',
        rut: '',
        banco: '',
        nroCuenta: '',
      });
    }
    ;
  };


  function cancelarEditar() {
    setEditar(false);
    setStateEditar({
      pagarA: '',
      rut: '',
      banco: '',
      nroCuenta: '',
    });
  };


  async function botInscribir() {
    try {
      if (dataSolicitud.origen && (dataSolicitud.origen === "valparaiso" || dataSolicitud.origen === "santiago")) {
        // let objInscripcion = {
        //   name: 'VM5_RoboticTesoreriaBanco',
        //   robot_admin_id: "6297a8597cb89458e6f0a620"
        // };
        let objInscripcion = {}
        if (dataSolicitud.origen === "valparaiso") {
          objInscripcion = {
            robot_id: "63dd2a840b3380e781841560",
            name: 'Proceso_Banco_Valparaiso',
            robot_admin_id: "63d3eae0f10c100186c18d59",
            organizacion: "vmbancovalparaiso"
          };
        } else {
          objInscripcion = {
            robot_id: "63dd2a840b3380819484155a",
            name: 'Proceso_Banco_Santiago',
            robot_admin_id: "63d3e9d6f10c100186c18d58",
            organizacion: "vmbancosantiago"
          };
        }
        await clienteAxios.post(
          cloudEndpoint('/robots/robots/start_process'),
          objInscripcion
        );
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Error proceso de SIGAD',
          text: 'No existe un robot para ese origen.'
        })
      }
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'EjecuciÃ³n robot bancario',
        text: 'La ejecuciÃ³n del robot no se pudo activar. Por favor intente mÃ¡s tarde.'
      })
    }
  }

  async function inscribirSolicitudAuto() {
    try {
      let solicitudes = {
        usuario_autorizacion: nombreUsuarioLogeado,
        mensaje: state.mensaje,
        comentario: state.comentario,
        comentario_extra: state.comentarioExtra,
        correos: correos,
        pago: dataSolicitud._id,
        detalle: pagos
      }
      const response = await clienteAxios.post(cloudEndpoint('/pagos/v2/agregar_pago'), solicitudes);

      //const response = await clienteAxios.post('pagos/agregar_pago', solicitudes);
      if (response.status === 200) {
        if (response.data.status === 404) {
          Swal.fire({
            icon: 'warning',
            title: 'No inscrito',
            text: 'La solicitud no se ha podido inscribir correctamente.'
          });
          return;
        } else {
          cargarSolicitudes(false)
          // setActualizarInscripcion(true)
          Swal.fire({
            icon: 'success',
            title: 'Solicitud Enviada',
            text: 'Este proceso podrÃ­a tardar 3 a 5 minutos en finalizar.' +
              ' El estado de la solicitud serÃ¡ actualizado cuando acabe.',
          }).then(res => {
            if (res) {
              setShow(false);
              borrarDatos();
              botInscribir();
            }
          });
        }
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Solicitud No Enviada',
          text: 'Ocurrio un error al intentar enviar la solicitud para la inscripciÃ³n. Intente nuevamente.',
        });
      }

    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Ocurrio un error',
        text: 'Lo sentimos, no hemos podido enviar la solicitud en estos momentos. Intente mÃ¡s tarde.',
      });
    }
  }

  async function inscribirSolicitud(tipo) {
    const solicitud = {
      _id: dataSolicitud._id,
      usuario_inscripcion: `${nombreUsuario} ${apellidoUsuario}`,
      dirigidoA: dataSolicitud.dirigidoA,
      pagar: state.pagarA,
      rut: state.rut,
      banco: state.banco,
      num_cuenta: state.nroCuenta,
      monto_total: state.montoTotal,
      altoMonto: state.altoMonto,
      mensaje: state.mensaje,
      comentario: state.comentario,
      comentario_extra: state.comentarioExtra,
      correos: correos,
      estado: tipo === 'manual' ? 'Agr. Manual' : 'Procesando',
      encolado: tipo === 'manual' ? false : true,
      detalle: pagos,
    };
    try {
      const response = await clienteAxios.put(cloudEndpoint('/pagos/v2/update'), solicitud);
      if (response.status === 200) {
        if (response.data.status === 404) {
          Swal.fire({
            icon: 'warning',
            title: 'No inscrito',
            text: 'La solicitud no se ha podido inscribir correctamente.'
          });
          return;
        } else {
          cargarSolicitudes(false)
          // setActualizarInscripcion(true)
          Swal.fire({
            icon: 'success',
            title: 'Solicitud Enviada',
            text: tipo === 'manual'
              ? 'Usted ha confirmado que esta solicitud ya fue Inscrita' +
              ' por lo cual su estado serÃ¡ actualizado de forma inmediata a InscripciÃ³n Manual.'
              :
              'Este proceso podrÃ­a tardar 3 a 5 minutos en finalizar.' +
              ' El estado de la solicitud serÃ¡ actualizado cuando acabe.',
          }).then(res => {
            if (res) {
              setShow(false);
              borrarDatos();
              if (tipo !== 'manual')
                botInscribir();
            }
          });
        }
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Solicitud No Enviada',
          text: 'Ocurrio un error al intentar enviar la solicitud para la inscripciÃ³n. Intente nuevamente.',
        });
      }
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Ocurrio un error',
        text: 'Lo sentimos, no hemos podido enviar la solicitud en estos momentos. Intente mÃ¡s tarde.',
      });
    }
    ;
  };

  async function actualizarInformacion() {
    let newPagos = [...pagos]
    await newPagos.map((item) => item.fecha_factura = (item.fecha_factura ? formatearFechaConGuionYYYYMMDD(item.fecha_factura) : null))
    const solicitud = {
      _id: dataSolicitud._id,
      dirigidoA: dataSolicitud.dirigidoA,
      pagar: state.pagarA,
      rut: state.rut,
      banco: state.banco,
      num_cuenta: state.nroCuenta,
      monto_total: state.montoTotal,
      comentario: state.comentario,
      comentario_extra: state.comentarioExtra,
      //id_beneficiario: state.id_beneficiario,
      detalle: newPagos,
    };
    if (state?.id_beneficiario?.length > 0) {
      solicitud.id_beneficiario = state.id_beneficiario;
    }
    try {
      const response = await clienteAxios.put(cloudEndpoint('/pagos/v2/update'), solicitud);
      if (response.status === 200) {
        if (response.data.status === 404) {
          Swal.fire({
            icon: 'warning',
            title: 'Problemas al actualizar',
            text: 'La solicitud no se ha podido actualizar correctamente.'
          });
          return;
        } else {
          setActualizarInscripcion(true)
          // cargarSolicitudes(false)
          Swal.fire({
            icon: 'success',
            title: 'Solicitud actualizada',
            text: 'La informaciÃ³n ingresada fue actualizada con Ã©xito.'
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
    ;
  };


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
      id_beneficiario: '',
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
    setCorreos([emailUsuario]);
    setTotal(undefined);
    setEditar(false);
  };


  function validarDatosPagarA() {
    let result = true;
    let errores = {
      pagarA: false,
      rut: false,
      montoTotal: false,
      nroCuenta: false
    };
    if (!checkIsNotEmpty(state.pagarA)) {
      errores.pagarA = true;
      result = false;
    }
    ;
    if (!checkIsNotEmpty(state.rut)) {
      errores.rut = true;
      result = false;
    }
    ;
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
      rut: errores.rut,
      montoTotal: errores.montoTotal,
      nroCuenta: errores.nroCuenta
    });
    return result;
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

  //Considerar Alto Monto
  const handleChangeConsiderar = (e) => {
    if (e.target.name === 'considerar_altoMonto') {
      setState({
        ...state,
        altoMonto: e.target.checked,
      })
    }
  }


  //TODO TODO validar si es mejor crear un componente aparte para facturas pedientes o se puede compartir logica con solicitud de pagos....
  return (
    <Fragment>
      {editarSolicitud
        ?
        <LightTooltip title='Edita la informaciÃ³n de la solicitud.'>
          <IconButton
            sx={{
              "& :hover": {
                transition: 'ease-out 0.3s',
                color: '#00AB55'
              }
            }}
            children={<EditIcon fontSize='small' />}
            onClick={() => setShow(true)}
            disabled={dataSolicitud.estado !== 'Pendiente' && dataSolicitud.estado !== 'Pagado' || !dataSolicitud.habilitado}
          />
        </LightTooltip>
        :
        <Button
          variant='outlined'
          onClick={() => setShow(true)}
          disabled={
            dataSolicitud?.estado !== 'Pendiente' ||
            dataSolicitud?.estado_sigad ||
            !dataSolicitud.habilitado ||
            (perfilUsuario.nombre !== 'Gerencia' && perfilUsuario.nombre !== 'Contable Banco')
          }
        >
          Agregar
        </Button>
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
              width: '90%',
              bgcolor: 'background.paper',
              boxShadow: 24,
              p: 2,
              borderRadius: '8px',
              maxHeight: 720,
              overflowY: 'auto'
            }}
          >
            <Grid item xs={11}>
              <Typography variant='h6' sx={{ color: '#00AB55' }}>
                {editarSolicitud ? 'Editar Solicitud' : 'Inscribir Solicitud'}
              </Typography>
            </Grid>
            <Grid item xs={1} align='right'>
              <CloseRounded sx={{ cursor: 'pointer' }} onClick={closeModal} />
            </Grid>

            {
              type !== 'pending' &&
              <>
                <Grid item xs={12} sx={{ borderBottom: '1px solid #E6E9EC', mb: 2, display: 'flex' }}>
                  <Typography marginTop={1}>InformaciÃ³n general</Typography>
                  {editar
                    ?
                    <IconButton
                      children={<EditOffIcon />}
                      onClick={cancelarEditar}
                    />
                    :
                    <IconButton
                      children={<EditIcon />}
                      onMouseLeave={() => setHoverEditar(false)}
                      onClick={() => setEditar(true)}
                      onMouseOver={() => setHoverEditar(true)}
                    />
                  }
                  {editar &&
                    <Button
                      variant='contained'
                      color='success'
                      sx={{ height: '30px', width: 80, color: '#FFF', textTransform: 'none', mt: 1 }}
                      disabled={noConfirmar}
                      onClick={actualizarDatos}
                    >
                      Guardar
                    </Button>
                  }
                </Grid>


                <Grid item xs={6} sx={(hoverEditar || editar) && {
                  border: '1px solid #FF9800',
                  p: 1,
                  borderRadius: '6px',
                  transition: 'ease-in 0.2s'
                }}>
                  <Grid container spacing={1}>
                    <Grid item xs={2}>
                      <Typography>Solicitado por</Typography>
                    </Grid>
                    <Grid item xs={10}>
                      <Input
                        type='text'
                        disabled
                        disableUnderline
                        sx={sxInputMui}
                        value={state.nombreSolicitante}
                      />
                    </Grid>

                    {!editarSolicitud &&
                      <Fragment>
                        <Grid item xs={2}>
                          <Typography color={error.dirigidoA ? 'error' : 'default'}>Solicitud para *</Typography>
                        </Grid>
                        <Grid item xs={10}>
                          <Input
                            type='text'
                            disabled
                            disableUnderline
                            sx={sxInputMui}
                            value={dataSolicitud.dirigidoA}
                          />
                          {/* <Autocomplete
                            options={nombresCredencialesPagos ?? []}
                            getOptionLabel={option => `${option.nombres} ${option.apellidos}`}
                            inputValue={state.dirigidoA}
                            value={state.dirigidoA}
                            onChange={(_, value) => handleChange('dirigidoA', value)}
                            onInputChange={(_, value) => setState({ ...state, dirigidoA: value })}
                            renderInput={params => (
                              <TextField
                                {...params}
                                variant='outlined'
                                color='success'
                                size='small'
                                label='Seleccionar'
                              />
                            )}
                          /> */}
                        </Grid>
                      </Fragment>
                    }

                    <Grid item xs={2}>
                      <Typography color={error.pagarA ? 'error' : 'default'}>Pagar a *</Typography>
                    </Grid>
                    <Grid item xs={10}>
                      <Input
                        type='text'
                        disabled
                        disableUnderline
                        sx={sxInputMui}
                        value={state.pagarA}
                      />
                      {editar &&
                        <Autocomplete
                          sx={{ my: 1 }}
                          options={pagarA ?? ''}
                          inputValue={stateEditar.pagarA}
                          onChange={(_, value) => handleChangeEditar('pagarA', value)}
                          onInputChange={(_, value) => setStateEditar({ ...stateEditar, pagarA: value })}
                          getOptionLabel={option => `${option.nombre} // ${option.alias}`}
                          renderInput={params => (
                            <TextField
                              {...params}
                              variant='outlined'
                              color='warning'
                              size='small'
                              label='Nuevo pagar a'
                            />
                          )}
                        />
                      }
                    </Grid>

                    <Grid item xs={2}>
                      <Typography color={error.rut ? 'error' : 'default'}>Rut *</Typography>
                    </Grid>
                    <Grid item xs={10}>
                      <Input
                        type='text'
                        disabled
                        disableUnderline
                        sx={sxInputMui}
                        value={state.rut}
                      />
                      {editar &&
                        <Autocomplete
                          sx={{ my: 1 }}
                          onKeyPress={e => tipeoRutSinPuntos(e)}
                          options={pagarA}
                          getOptionLabel={option => option.rut}
                          inputValue={stateEditar.rut}
                          onChange={(_, value) => handleChangeEditar('rut', value)}
                          onInputChange={(_, value) => setStateEditar({ ...stateEditar, rut: value })}
                          renderInput={params => (
                            <TextField
                              {...params}
                              variant='outlined'
                              color='warning'
                              size='small'
                              label='Nuevo rut'
                            />
                          )}
                        />
                      }
                    </Grid>

                    <Grid item xs={2}>
                      <Typography color={error.banco ? 'error' : 'default'}>Banco</Typography>
                    </Grid>
                    <Grid item xs={10}>
                      <Input
                        type='text'
                        disabled
                        disableUnderline
                        sx={sxInputMui}
                        value={state.banco}
                      />
                      {editar &&
                        <LightTooltip
                          title={"Banco ser autocompletado al seleccionar 'Pagar a', 'Rut' o 'Nro. Cuenta'."}>
                          <TextField
                            variant='outlined'
                            color='warning'
                            size='small'
                            label='Nuevo banco'
                            sx={{ width: '100%', my: 1 }}
                            value={stateEditar.banco}
                            disabled
                          />
                        </LightTooltip>
                      }
                    </Grid>

                    <Grid item xs={2}>
                      <Typography color={error.nroCuenta ? 'error' : 'default'}>Nro. Cuenta *</Typography>
                    </Grid>
                    <Grid item xs={10}>
                      <Input
                        type='text'
                        disabled
                        disableUnderline
                        sx={sxInputMui}
                        value={state.nroCuenta}
                      />
                      {editar &&
                        <Autocomplete
                          sx={{ my: 1 }}
                          onKeyPress={e => tipeoSoloNumero(e)}
                          options={pagarA}
                          getOptionLabel={option => option.num_cuenta}
                          inputValue={stateEditar.nroCuenta}
                          onChange={(_, value) => handleChangeEditar('nroCuenta', value)}
                          onInputChange={(_, value) => setStateEditar({ ...stateEditar, nroCuenta: value })}
                          renderInput={params => (
                            <TextField
                              {...params}
                              label='Nuevo nÃºmero de cuenta'
                              variant='outlined'
                              size='small'
                              color='warning'
                            />
                          )}
                        />
                      }
                    </Grid>
                  </Grid>
                </Grid>

                <Grid item xs={6} pl={4}>
                  <Grid container spacing={1}>
                    {editarSolicitud &&
                      <Fragment>
                        <Grid item xs={2}>
                          <Typography color={error.dirigidoA ? 'error' : 'default'}>Solicitud para *</Typography>
                        </Grid>
                        <Grid item xs={10}>
                          {/* <Autocomplete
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
                          /> */}
                          <Input
                            type='text'
                            disabled
                            disableUnderline
                            sx={sxInputMui}
                            value={dataSolicitud.dirigidoA}
                          />
                        </Grid>
                      </Fragment>
                    }

                    <Grid item xs={2}>
                      <Typography color={error.montoTotal ? 'error' : 'default'}>Monto total *</Typography>
                    </Grid>
                    <Grid item xs={(editarSolicitud || !esJefeContable) ? 10 : 7}>
                      <Input
                        type='text'
                        disableUnderline
                        sx={sxInputMui}
                        value={state.montoTotal}
                        onChange={e => handleChange('montoTotal', e.target.value)}
                      />
                    </Grid>

                    {!editarSolicitud &&
                      <Fragment>
                        <Grid item xs={2}>
                          <Typography>Mensaje</Typography>
                        </Grid>
                        <Grid item xs={10}>
                          <TextareaAutosize
                            maxRows={2}
                            maxLength={30}
                            sx={{ borderRadius: '3px !important', minHeight: 40 }}
                            placeholder='Ingrese mensaje'
                            value={state.mensaje.substring(0, 30)}
                            onChange={e => handleChange('mensaje', validAlfanumerico(e.target.value))}
                          />
                        </Grid>
                      </Fragment>
                    }

                    <Grid item xs={2}>
                      <Typography>Comentario</Typography>
                    </Grid>
                    <Grid item xs={10}>
                      <TextareaAutosize
                        maxRows={2}
                        maxLength={200}
                        sx={{ borderRadius: '3px !important' }}
                        placeholder='Ingrese comentario'
                        value={state.comentario.substring(0, 50)}
                        onChange={e => handleChange('comentario', validAlfanumerico(e.target.value))}
                      />
                    </Grid>

                    <Grid item xs={2}>
                      <Typography>Comentario Adicional</Typography>
                    </Grid>
                    <Grid item xs={10}>
                      <TextareaAutosize
                        maxRows={2}
                        maxLength={500}
                        sx={{ borderRadius: '3px !important' }}
                        placeholder='Ingrese comentario extra'
                        value={state.comentarioExtra.substring(0, 500)}
                        onChange={e => handleChange('comentarioExtra', e.target.value)}
                      />
                    </Grid>

                    {!editarSolicitud &&
                      <Fragment>
                        <Grid item xs={2}>
                          <Typography>CC</Typography>
                        </Grid>
                        <Grid item xs={10} onMouseMove={verificarCorreos}>
                          <div>
                            <TagsInput
                              className={{ tag: { height: '24px' } }}
                              name='correo'
                              value={correos}
                              onChange={setCorreos}
                              placeHolder='correo@ejemplo.com'
                            />
                          </div>
                          {error.correo
                            ? <Typography color='error'>{error.correo}</Typography>
                            : <Typography color={'#c4c4c4'}>Presionar Enter para agregar otro correo (MÃ¡ximo 5
                              correos).</Typography>
                          }
                        </Grid>
                      </Fragment>
                    }

                    {/* Check Box Alto Monto */}
                    {!editarSolicitud && state.banco !== 'BANCO DE CHILE - EDWARDS' &&
                      <Fragment>
                        <Grid item xs={2}>
                          <Typography marginTop={1} align='left'>Alto monto</Typography>
                        </Grid>
                        <Grid item xs={1}>
                          <Checkbox
                            //color='success'
                            checked={state.altoMonto}
                            onChange={e => handleChange('altoMonto', e.target.checked)}
                          />
                        </Grid>
                      </Fragment>
                    }

                    <Fragment>
                      <Grid item xs={2}>
                      </Grid>
                      <Grid
                        item xs={10}
                      >
                        {isValidateAltoMonto &&
                          <LightTooltip
                            title={
                              'Al activar esta opcion el pago se considerara como Alto Monto'
                            }
                          >
                            <FormControlLabel
                              sx={{ font: 'bold' }}
                              label='Activar Alto Monto'
                              control={
                                <Checkbox
                                  name='considerar_altoMonto'
                                  color='primary'
                                  checked={state.altoMonto}
                                  onChange={handleChangeConsiderar}
                                />
                              }
                            />
                          </LightTooltip>
                        }
                      </Grid>
                    </Fragment>

                  </Grid>
                </Grid>
              </>
            }

            {!editar &&
              <Fragment>
                <Grid item xs={10} marginTop={3}>
                  <Typography variant='h6'>Lista de Pagos</Typography>
                </Grid>
                <LightTooltip
                  title={
                    "Para 'Agregar un Pago' debe completar todos los campos requeridos (*)"
                  }
                >
                  <Grid item xs={2} marginTop={3} align='right' onMouseOver={validarDatosPagarA}>
                    <Button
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
                  item
                  xs={12}
                  sx={{ backgroundColor: '#FFF', mt: 2, mb: 1, borderRadius: '8px' }}
                >
                  <TableContainer sx={{ maxHeight: '300px' }}>
                    <Table stickyHeader aria-label="sticky table">
                      <TableHead sx={{ backgroundColor: '#efefef' }}>
                        <TableRow>
                          {headersListaPago.map(header => (
                            <TableCell {...header.props} key={header.title} sx={{ py: 1 }}>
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
                            />
                          ))
                          :
                          <Typography ml={2} my={2}>Por favor agregue un pago...</Typography>
                        }
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Grid>

                <Grid item xs={12} align='right'>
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
              </Fragment>
            }
            {!editarSolicitud
              ?
              <Fragment>
                <Grid item xs={6} align='center' marginTop={1}>
                  <Button
                    variant='contained'
                    color='warning'
                    sx={{ height: '30px', width: 130, color: '#FFF', textTransform: 'none' }}
                    disabled={noConfirmar || editar}
                    onClick={() => inscribirSolicitud('manual')}
                  >
                    Insc. Manual
                  </Button>
                </Grid>
                <LightTooltip title='Complete los campos requeridos (*) para continuar.'>
                  <Grid item xs={6} align='center' marginTop={1}>
                    <Button
                      variant='contained'
                      color='success'
                      sx={{ height: '30px', width: 130, color: '#FFF', textTransform: 'none' }}
                      disabled={noConfirmar || editar}
                      onClick={inscribirSolicitudAuto}
                    >
                      Insc. AutomÃ¡tica
                    </Button>
                  </Grid>
                </LightTooltip>
              </Fragment>
              :
              <Grid item xs={12} align='center' marginTop={1}>
                <Button
                  variant='contained'
                  color='success'
                  sx={{ height: '30px', width: 130, color: '#FFF', textTransform: 'none' }}
                  disabled={noConfirmar || editar}
                  onClick={actualizarInformacion}
                >
                  Guardar
                </Button>
              </Grid>
            }
          </Grid>
        </Modal>
      </ThemeProvider>
    </Fragment>
  );
}

export default ActualizarSolicitud;


export const sxInputMui = {
  border: '1px solid #C4C4C4',
  borderRadius: '3px',
  width: '100%',
  minHeight: '36px',
  pl: 1
}






