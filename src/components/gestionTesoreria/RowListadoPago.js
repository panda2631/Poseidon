//React
import { useState, useEffect } from 'react';

//ConexiÃ³n
import clienteAxios, { cloudEndpoint, storageDocumentUrl } from '@/config/axios';
import tenant from '@/tenants';
import useChangePaymentState from '../../hooks/api/pagos/useChangePaymentState';

//Material-ui
import {
  Table,
  TableBody,
  TableRow,
  TableCell,
  Collapse,
  Typography,
  Box,
  Chip,
  Badge,
  Checkbox,
  styled,
  IconButton,
  Button,
  LinearProgress,
  Modal
} from '@mui/material';
import { makeStyles } from '@/utils/makeStylesCompat';
import ClearIcon from '@mui/icons-material/Clear';
import TimerIcon from '@mui/icons-material/Timer';
import AndroidIcon from '@mui/icons-material/Android';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import BlockIcon from '@mui/icons-material/Block';
import TaskIcon from '@mui/icons-material/Task';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import RestorePageIcon from '@mui/icons-material/RestorePage';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import DescriptionRoundedIcon from '@mui/icons-material/DescriptionRounded';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';

//Componentes
import { LightTooltip } from '@/views/MiGestionViewV2/ModificarDespacho/modificarDespacho';
import { formatearFechaHoraMinuto } from '@/components/GenericActions/index';
import TableHeader from '@/components/HeaderTable';

//Complementos
import { getUsuarioLogeado } from '@/utils/getUsuarioLogeado';
import { DocumentoNuevaVentana } from '@/utils/mostrarDocumento';
import { gestionTesoreriaDetalle, cuadreContable } from '@/utils/headers';
import Swal from 'sweetalert2';
import InscribirSolicitud from './ActualizarSolicitud';
import ActualizarSolicitud from './ActualizarSolicitud';
import RowListadoPagoDetalle from './RowListadoPagoDetalle';
import LightTooltipComponent from '../Tooltip/LightTooltip';
import RevertirEstadoSolicitud from './RevertirEstadoSolicitud';
import IngresarEgresoManual from './AsignarNumCompEgreso';
import ActualizarFacturaPendiente from './ActualizarFacturaPendiente';
import RowCuadraturaListadoFacturaPendiente from './RowCuadraturaListadoFacturaPendiente';
import { askSwal } from '@/helpers/swalHelpers';
import ModalHistorialProcesos from './ModalHistorialProcesos';
import EditIcon from '@mui/icons-material/Edit';
import { ModalInscripcionAuto } from './ModalInscripcionAuto';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import { timedSwal } from '@/helpers/swalHelpers';
import GppMaybeIcon from '@mui/icons-material/GppMaybe';

const StyledBadge = styled(Badge)(({ theme }) => ({
  '& .MuiBadge-badge': {
    right: -20,
    top: 11,
    border: `2px solid ${theme.palette.background.paper}`,
    padding: '0 4px',
  },
}));


function RowListadoPago({
  cargarSolicitudes,
  gestionTesoreria,
  pago,
  setActualizarData,
  setSolicitudesSeleccionadas,
  solicitudesSeleccionadas,
  noPagado,
  tipoRow,
  setState,
  sumarMontos,
  setSumarMontos,
  forceChecked,
  eliminarSolicitudListado
}) {


  //VARIABLES
  let colorChipEstado
  let iconType
  let variantType
  const { nombres: nombreUsuario, apellidos: apellidoUsuario, perfil } = getUsuarioLogeado
  const nombreUsuarioLogeado = `${nombreUsuario} ${apellidoUsuario}`

  // HOOKS
  const { post } = useChangePaymentState(() => setActualizarData(true));
  const [open, setOpen] = useState(false);
  const [actualizarInscripcion, setActualizarInscripcion] = useState(false);
  const [checked, setChecked] = useState(false);
  const [cantidadFacturas, setCantidadFacturas] = useState(0)
  const [dataSolicitud, setDataSolicitud] = useState({})
  const [erroDetail, setErroDetail] = useState(false)
  const [loadingDetail, setLoadingDetail] = useState(false)


  const useStyles = makeStyles((theme) => ({
    duplicateExist: {
      background: "#FFE493  !important",
    }
  })
  )

  const classes = useStyles();

  const showColor = () => {
    if (pago.posible_duplicado === true) {
      return classes.duplicateExist;

    }
  }

  useEffect(() => {
    if (actualizarInscripcion) {
      setActualizarData(true);
      setActualizarInscripcion(false)
    }
  }, [actualizarInscripcion, setActualizarData])

  useEffect(() => {
    if (pago && pago.detalle) {
      setDataSolicitud(pago)

      let cantidad = 0
      pago.detalle.forEach(detalle => {
        if (detalle.num_factura) cantidad++
      });
      setCantidadFacturas(cantidad)
    }
  }, [pago])

  // FUNCTIONS
  async function consultarDetail() {
    try {
      setLoadingDetail(true)
      const url = cloudEndpoint('/pagos/v2/obtener_documento_egreso')
      const jsonDetail = { num_comp_egreso: pago.num_comp_egreso }
      const res = await clienteAxios.post(url, jsonDetail)
      if (res.status === 200) {
        setDataSolicitud(res.data)
        setLoadingDetail(false)
      }
    } catch (error) {
      setLoadingDetail(false)
      setErroDetail(true)
    }
  }


  function handleOpen() {
    setOpen(!open);
  };

  function handleShowDocumento() {
    if (pago?.detalle?.length > 0) {
      pago.detalle.map((item) => {
        if (item.documento) {
          let url = item.documento;
          let name_url = url.split('/o/').pop().split('?').shift();
          let visualizar_url = storageDocumentUrl(decodeURIComponent(name_url))
          window.open(visualizar_url, '_blank').focus();
        }
      })
    }
  }


  function handleChangeAgregar() {
    if (checked) {
      setChecked(false);
      const solicitudesActualizadas = solicitudesSeleccionadas.filter(el => el !== pago._id);
      setSolicitudesSeleccionadas(solicitudesActualizadas);
      setSumarMontos(sumarMontos - pago.monto_total);
    } else {
      setChecked(true);
      setSolicitudesSeleccionadas([...solicitudesSeleccionadas, pago._id]);
      setSumarMontos(sumarMontos + pago.monto_total);
    }
    ;
  };

  function encolarSolicitud(msjError) {
    Swal.fire({
      icon: 'info',
      title: msjError,
      text: 'Â¿Desea reenviar el egreso?',
      showConfirmButton: true,
      showDenyButton: true,
      showCancelButton: true,
      confirmButtonText: 'SÃ­, reenviar egreso.',
      confirmButtonColor: '#2CBA73',
      denyButtonText: 'Deseo ingresar un nÃºmero de egreso manualmente.',
      denyButtonColor: '#1f52ad',
      cancelButtonText: 'No, cerrar por ahora.',
      customClass: {
        actions: 'swal2-actions-column' // <- Dispone los botones verticalmente
      }
    }).then(res => {
      if (res.isConfirmed) {
        ejecutarReenvio();
      } else if (res.isDenied) {
        abrirModalEgresoManual();
      }
    });
  }

  // FunciÃ³n auxiliar para reintentar segÃºn estado actual
  function ejecutarReenvio() {
    if (pago.estado_sigad === 'Error') {
      confirmarPago();
    } else if (pago.estado === 'Error' || pago.estado === 'Error Banco') {
      inscribirSolicitud();
    }
  }

  // Modal secundario para capturar el nÃºmero de egreso y llamar a la API
  function abrirModalEgresoManual() {
    Swal.fire({
      title: 'Ingrese el nÃºmero de egreso',
      input: 'text',
      inputPlaceholder: 'Ej: 123456',
      showCancelButton: true,
      confirmButtonText: 'Enviar',
      confirmButtonColor: '#2CBA73',
      cancelButtonText: 'Cancelar',
      inputValidator: (value) => {
        if (!value || !value.trim()) {
          return 'Debe ingresar un nÃºmero de egreso vÃ¡lido';
        }
      }
    }).then(res => {
      if (res.isConfirmed && res.value) {
        const numEgreso = res.value.trim();

        // Llamada a la API con el valor ingresado
        enviarEgresoManual(numEgreso);
      }
    });
  }

  // FunciÃ³n de ejemplo para invocar tu API
  function enviarEgresoManual(numEgreso) {
    Swal.showLoading();

    // Reemplaza esta URL y mÃ©todo por tu endpoint real
    fetch(cloudEndpoint('/pagos/v2/actualizar_egreso_manual'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        pagoId: pago._id, // o la referencia que uses
        numeroEgreso: numEgreso,
        usuario: `${nombreUsuario} ${apellidoUsuario}`
      })
    })
      .then(response => {
        if (!response.ok) throw new Error('Error al procesar el egreso');
        return response.json();
      })
      .then(data => {
        Swal.fire('Â¡Ã‰xito!', 'El nÃºmero de egreso se guardÃ³ correctamente.', 'success');
      })
      .catch(error => {
        Swal.fire('Error', error.message || 'No se pudo enviar el egreso.', 'error');
      });
  }

  function confirmarPosibleIngreso(msjError) {
    Swal.fire({
      icon: 'info',
      title: msjError,
      text: 'Â¿Desea confirmar que si fue agregado?',
      showConfirmButton: true,
      showCancelButton: true,
      showDenyButton: true,
      confirmButtonText: 'SÃ­, confirmo que ya existe en Banco Chile.',
      confirmButtonColor: '#2CBA73',
      denyButtonColor: '#1f52ad',
      denyButtonText: 'No, no esta Agregado. Deseo Ejecutar robot.',
      cancelButtonText: 'Por ahora no harÃ© nada, cerrar.'
    }).then(res => {
      if (res.isConfirmed) {
        if (pago.estado === 'Error' || pago.estado === 'Error Banco') confirmarAgregadoSolicitud()
      } else if (res.isDenied) {
        if (pago.estado === 'Error' || pago.estado === 'Error Banco') inscribirSolicitud()
      }
    })
  }


  async function confirmarAgregadoSolicitud() {

    const solicitud = {
      _id: pago._id,
      usuario_inscripcion: `${nombreUsuario} ${apellidoUsuario}`,
      dirigidoA: pago.dirigidoA,
      pagar: pago.pagarA,
      rut: pago.rut,
      banco: pago.banco,
      num_cuenta: pago.nroCuenta,
      monto_total: pago.montoTotal,
      altoMonto: pago.altoMonto,
      mensaje: pago.mensaje,
      comentario: pago.comentario,
      correos: pago.correos,
      estado: 'Agregado',
      encolado: false,
      detalle: pago.detalle
    };

    const then = new Date(dataSolicitud.fecha_solicitud);
    const now = new Date();

    const msBetweenDates = Math.abs(then.getTime() - now.getTime());

    const daysBetweenDates = msBetweenDates / (24 * 60 * 60 * 1000);

    if (daysBetweenDates < 60) {
      try {

        const response = await clienteAxios.put('pagos', solicitud);
        if (response.status === 200) {
          if (response.data.status === 404) {
            Swal.fire({
              icon: 'warning',
              title: 'No inscrito',
              text: 'Posible duplicidad, favor verifique que el pago no fue realizado previamente'
            });
            return;
          } else {

            cargarSolicitudes(false)
            Swal.fire({
              icon: 'success',
              title: 'Cambio de estado Agregado',
              text: 'Se ha cambiado el estado Â¡Gracias!',
            });
            return;
          }
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Solicitud No Enviada',
            text: 'Ocurrio un error al intentar de cambiar el estado Agregado del pago. Intente nuevamente.',
          });
        }
      } catch (error) {
        Swal.fire({
          icon: 'error',
          title: 'Ocurrio un error',
          text: 'Lo sentimos, no hemos podido cambiar de estado Agregado del pago en estos momentos. Intente mÃ¡s tarde.',
        });
      }

    } else {
      Swal.fire({
        icon: 'error',
        title: 'EjecuciÃ³n robot bancario',
        text: 'El pago supera los 60 dÃ­as de su posible ingreso, favor verificar'
      })
    };
  };

  function pagoRealizado() {
    Swal.fire({
      icon: 'info',
      text: 'Para editar informaciÃ³n de pagos realizados ingrese a Facturas Pendientes',
      showCancelButton: true,
      showConfirmButton: false,
      cancelButtonText: 'Volver'
    })
  }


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

  async function inscribirSolicitud() {
    const solicitud = {
      _id: pago._id,
      usuario_inscripcion: `${nombreUsuario} ${apellidoUsuario}`,
      dirigidoA: pago.dirigidoA,
      pagar: pago.pagarA,
      rut: pago.rut,
      banco: pago.banco,
      num_cuenta: pago.nroCuenta,
      monto_total: pago.montoTotal,
      altoMonto: pago.altoMonto,
      mensaje: pago.mensaje,
      comentario: pago.comentario,
      correos: pago.correos,
      estado: 'Procesando',
      encolado: true,
      detalle: pago.detalle,
    };

    const then = new Date(dataSolicitud.fecha_solicitud);
    const now = new Date();

    const msBetweenDates = Math.abs(then.getTime() - now.getTime());

    const daysBetweenDates = msBetweenDates / (24 * 60 * 60 * 1000);

    if (daysBetweenDates < 7) {
      try {

        const response = await clienteAxios.put('pagos', solicitud);
        if (response.status === 200) {
          if (response.data.status === 404) {
            Swal.fire({
              icon: 'warning',
              title: 'No inscrito',
              text: 'Posible duplicidad, favor verifique que el pago no fue realizado previamente'
            });
            return;
          } else {

            cargarSolicitudes(false)
            Swal.fire({
              icon: 'success',
              title: 'Reprocesando',
              text: 'Este proceso podrÃ­a tardar 3 a 5 minutos en finalizar.' +
                ' El estado de la solicitud serÃ¡ actualizado cuando acabe.',
            }).then(res => res && botInscribir())
          }
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Solicitud No Enviada',
            text: 'Ocurrio un error al intentar reprocesar la solicitud para la inscripciÃ³n. Intente nuevamente.',
          });
        }
      } catch (error) {
        Swal.fire({
          icon: 'error',
          title: 'Ocurrio un error',
          text: 'Lo sentimos, no hemos podido reprocesar la solicitud en estos momentos. Intente mÃ¡s tarde.',
        });
      }

    } else {
      Swal.fire({
        icon: 'error',
        title: 'EjecuciÃ³n robot bancario',
        text: 'La ejecuciÃ³n del robot no se pudo activar porque la fecha de solicitud supera los 7 dÃ­as.'
      })
    };
  };

  async function botActivarProcesoSigad() {
    const then = new Date(dataSolicitud.fecha_solicitud);
    const now = new Date();

    const msBetweenDates = Math.abs(then.getTime() - now.getTime());

    const daysBetweenDates = msBetweenDates / (24 * 60 * 60 * 1000);

    if (daysBetweenDates < 7) {
      try {
        if (dataSolicitud.origen && (dataSolicitud.origen === "valparaiso" || dataSolicitud.origen === "santiago")) {
          let objRobotSigad = {}
          if (dataSolicitud.origen === "valparaiso") {
            objRobotSigad = {
              robot_id: "63dd2a850b3380b1a5841572",
              name: 'Proceso_sigad_valparaiso',
              robot_admin_id: "63d3ee5df10c100186c18d5b",
              organizacion: "vmtesoreriavalparaiso"
            };
          } else {
            objRobotSigad = {
              robot_id: "63dd2a840b3380b39b841556",
              name: 'Proceso_sigad_santiago',
              robot_admin_id: "63d3ebdbf10c100186c18d5a",
              organizacion: "vmtesoreriasantiago"
            };
          }
          await clienteAxios.post(
            cloudEndpoint('/robots/robots/start_process'),
            objRobotSigad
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
          title: 'Error proceso de SIGAD',
          text: 'La ejecuciÃ³n del robot no se pudo activar. Por favor intente mÃ¡s tarde.'
        })
      }
    } else {
      Swal.fire({
        icon: 'error', title: 'Error proceso de SIGAD',
        text: 'La ejecuciÃ³n del robot no se pudo activar porque la fecha de solicitud supera los 7 dÃ­as.'
      })
    }
  }


  async function confirmarPago() {

    const then = new Date(dataSolicitud.fecha_solicitud);
    const now = new Date();

    const msBetweenDates = Math.abs(then.getTime() - now.getTime());

    const daysBetweenDates = msBetweenDates / (24 * 60 * 60 * 1000);

    //console.log(daysBetweenDates);

    if (daysBetweenDates < 7) {
      try {
        let solicitudes = {
          usuario_autorizacion: nombreUsuarioLogeado,
          pagos: [pago._id]
        }
        const response = await clienteAxios.post(cloudEndpoint('/pagos/v2/confirmacion_pago'), solicitudes);

        //const response = await clienteAxios.post('pagos/confirmacion_pago', solicitudes);
        if (response.status === 200) {
          if (response.data.status === 404) {
            Swal.fire({
              icon: 'warning',
              title: 'ActualizaciÃ³n Erronea',
              text: 'Posible duplicidad, favor verifique que el pago no fue realizado previamente'
            });
            return;
          } else {

            botActivarProcesoSigad();
          }
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Solicitud No Actualizada',
            text: 'Ocurrio un error al intentar actualizar el estado de las solicitudes. Intente nuevamente.',
          });
        }
      } catch (error) {
        Swal.fire({
          icon: 'error',
          title: 'Ocurrio un error',
          text: 'Lo sentimos, no hemos podido actualizar las solicitudes en estos momentos. Intente mÃ¡s tarde.',

        });
      }
    } else {
      Swal.fire({
        icon: 'error',
        title: 'EjecuciÃ³n robot bancario',
        text: 'La ejecuciÃ³n del robot no se pudo activar porque la fecha de solicitud supera los 7 dÃ­as.'
      })
    }
    cargarSolicitudes(true);
  };


  function consultarEliminarSolicitud() {
    askSwal(
      'Â¿Eliminar solicitud?',
      'La solicitud serÃ¡ eliminada de forma permanente. Si desea continuar confirme con el botÃ³n.',
      () => eliminarSolicitud(),
      'Si, eliminar',
      'Cancelar',
      'warning'
    )
  }

  function consultarEliminarEgreso() {
    askSwal(
      'Â¿Desea eliminar este EGRESO?',
      'El egreso serÃ¡ eliminada de forma permanente. Si desea continuar confirme con el botÃ³n.',
      handleChangeDeleteEGresoForever,
      'Si, eliminar egreso',
      'Cancelar',
      'warning'
    )
  }

  const handleChangeDeleteEGresoForever = async () => {
    let obj = {
      _id: pago?._id,
      usuario: nombreUsuarioLogeado,
    }
    if (pago?.habilitado === true) {
      try {
        let response = await clienteAxios.post('pagos/eliminacion_pago_con_egreso', obj);
        if (response.status === 200)
          Swal.fire({
            icon: 'warning',
            title: 'Eliminar EGRESO',
            text: 'Haz eliminado el egreso seleccionado.'
          }).then((result) => {
            if (result)
              cargarSolicitudes(true);
          })
        else
          timedSwal('error', 'OcurrÃ­o un error', 'Por favor reintenta.');
      } catch (error) {
        timedSwal('error', 'OcurrÃ­o un error', 'Por favor reintenta.');
      }
    }
  }

  function consultarAnularSolicitud() {
    askSwal(
      'Â¿Anular solicitud?',
      'La solicitud serÃ¡ anulada. Si desea continuar confirme con el botÃ³n.',
      () => anularSolicitud(),
      'Si, anular',
      'Cancelar',
      'warning'
    )
  }

  async function handleDeletePayment(pago, estadoHabilitado) {
    await post({ _id: pago._id, habilitado: estadoHabilitado });

    setState(oldState => ({
      ...oldState,
      considerar_inscritos: false,
      considerar_pagados: false,
      considerar_pendientes: false,
      considerar_procesando: false,
      considerar_todos: true,
      dirigidoA: '',
      estado: '',
      habilitado: true,
      skip: 0,
    }));
  }

  async function anularSolicitud() {
    const objAnular = {
      _id: pago._id,
      habilitado: false,
      usuario: nombreUsuarioLogeado,
    };
    setState(oldState => ({
      ...oldState,
      considerar_inscritos: false,
      considerar_pagados: false,
      considerar_pendientes: false,
      considerar_procesando: false,
      considerar_todos: true,
      dirigidoA: '',
      estado: '',
      habilitado: true,
      skip: 0,
    }));

    try {
      const response = await clienteAxios.put('pagos', objAnular);
      if (response.status === 200) {
        if (response.data.status === 404) {
          Swal.fire({
            icon: 'warning',
            title: 'No inscrito',
            text: 'La solicitud no se ha podido anular correctamente.'
          });
          return;
        } else {
          Swal.fire({
            icon: 'success',
            title: 'Anulada',
            text: 'La solicitud fue Anulada con Ã©xito.'
          })

        }
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Solicitud No Anulada',
          text: 'Ocurrio un error al intentar anular la solicitud. Intente nuevamente.',
        });
      }
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Ocurrio un error',
        text: 'Lo sentimos, no hemos podido anular la solicitud en estos momentos. Intente mÃ¡s tarde.',
      });
    }
  }


  async function eliminarSolicitud() {
    const objEliminar = {
      _id: pago._id,
      eliminado: true,
      usuario: nombreUsuarioLogeado,
    };

    try {
      const response = await clienteAxios.put('pagos', objEliminar);
      if (response.status === 200) {
        if (response.data.status === 404) {
          Swal.fire({
            icon: 'warning',
            title: 'No inscrito',
            text: 'La solicitud no se ha podido eliminar correctamente.'
          });
          return;
        } else {
          cargarSolicitudes(false)
          Swal.fire({
            icon: 'success',
            title: 'Eliminada',
            text: 'La solicitud fue eliminada con Ã©xito.'
          })
        }
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Solicitud No Eliminada',
          text: 'Ocurrio un error al intentar eliminar la solicitud. Intente nuevamente.',
        });
      }
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Ocurrio un error',
        text: 'Lo sentimos, no hemos podido eliminar la solicitud en estos momentos. Intente mÃ¡s tarde.',
      });
    }
  }


  //CONDICIONES
  if (pago.estado && (!pago.estado_sigad || pago.estado_sigad === '')) {
    if (pago.estado === 'Pendiente') {
      colorChipEstado = 'default'
      iconType = <AddCircleOutlineIcon />
    } else if (pago?.estado === 'En cola banco') {
      colorChipEstado = 'primary'
      iconType = <TimerIcon />
      variantType = "outlined"
    } else if (pago?.estado === 'Procesando banco') {
      colorChipEstado = 'warning'
      iconType = <AndroidIcon />
    } else if (pago?.estado === 'Agr. Manual' || pago.estado === 'Agregado') {
      colorChipEstado = 'info'
      iconType = <AccountBalanceIcon />
    } else if (pago?.estado === 'Autorizado') {
      colorChipEstado = 'primary'
      variantType = "outlined"
      iconType = <CheckCircleIcon />
    } else if (pago?.estado === 'Error' || pago?.estado === 'Error Banco') {
      colorChipEstado = 'error'
      iconType = <ClearIcon />
    }
  } else if (pago.estado_sigad !== '') {
    if (pago.estado_sigad === 'En cola SIGAD') {
      colorChipEstado = 'primary'
      iconType = <TimerIcon />
      variantType = "outlined"
    } else if (pago?.estado_sigad === 'Procesando SIGAD') {
      colorChipEstado = 'warning'
      iconType = <AndroidIcon />
    } else if (pago?.estado_sigad === 'Terminado') {
      colorChipEstado = 'primary'
      iconType = <CheckCircleIcon />
    } else if (pago?.estado_sigad === 'Term. Manual') {
      colorChipEstado = 'primary'
      iconType = <CheckCircleIcon />
    }
    else if (pago?.estado_sigad === 'Error' || pago?.estado_sigad === 'Error SIGAD') {
      colorChipEstado = 'error'
      iconType = <ClearIcon />
    }
  }


  return (
    <>
      {
        loadingDetail &&
        <TableRow>
          <TableCell colSpan={12}><LinearProgress /></TableCell>
        </TableRow>
      }

      <TableRow
        hover
        sx={!open
          ? { boxShadow: '0 2px 1px #e3e3e3', transition: 'ease-out 0.3s' }
          : { backgroundColor: '#dbead5', transition: 'ease-out 0.3s' }
        }
        className={showColor()}
      >

        {!gestionTesoreria &&
          <>
            {(noPagado)
              ?
              <TableCell padding='checkbox' sx={{ paddingY: '8px' }}>
                <Checkbox
                  checked={forceChecked !== undefined ? forceChecked : checked}
                  onChange={handleChangeAgregar} />
              </TableCell>
              :
              <TableCell />
            }
          </>
        }

        <TableCell sx={{ paddingX: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          {dataSolicitud.posible_duplicado === true ?
            <LightTooltipComponent
              title={'Posible duplicado'}
              placement={'top'}
              children={
                <IconButton
                  color='error'
                  children={<GppMaybeIcon color='error' />}
                />
              }
            /> : <></>
          }
        </TableCell>
        {/* Despacho */}
        <TableCell sx={{ paddingY: '8px', paddingX: 1, }} scope='row'>
          <Typography sx={{ fontSize: { xs: '11px', lg: '13px', fontWeight: 'bold' } }}>
            {dataSolicitud?.detalle?.length > 1
              ?
              <StyledBadge
                badgeContent={dataSolicitud.detalle?.length > 1 && `${'+'}${dataSolicitud.detalle.length - 1}`}
                color={dataSolicitud.detalle?.length > 1 ? 'primary' : 'default'}
              >
                {dataSolicitud.detalle?.length > 0 && dataSolicitud.detalle[0].numero_despacho}
              </StyledBadge>
              :
              <>
                {dataSolicitud?.detalle?.length > 0 && dataSolicitud?.detalle[0]?.numero_despacho}
              </>
            }
          </Typography>
        </TableCell>

        {/* Pagar a */}
        <TableCell sx={{ paddingY: '8px', pl: 2, pr: 1 }}>
          {dataSolicitud?.pagar
            ?
            <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
              {dataSolicitud?.pagar}
            </Typography>
            :
            <Chip
              label="No disponible"
              variant="outlined"
              sx={{
                fontSize: '10px',
                fontWeight: '500'
              }}
            />
          }
        </TableCell>

        {/* Solicitado por */}
        <TableCell sx={{ paddingY: '8px', paddingX: 1, }}>
          {dataSolicitud?.usuario_creacion
            ?
            <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
              {dataSolicitud.usuario_creacion}
            </Typography>
            :
            <Chip
              label="No disponible"
              variant="outlined"
              sx={{
                fontSize: '10px',
                fontWeight: '500'
              }}
            />
          }
        </TableCell>

        {/* Dirigido a */}
        <TableCell sx={{ paddingY: '8px', paddingX: 1, }}>
          {dataSolicitud?.dirigidoA
            ?
            <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
              {dataSolicitud.dirigidoA}
            </Typography>
            :
            <Chip
              label="No disponible"
              variant="outlined"
              sx={{
                fontSize: '10px',
                fontWeight: '500'
              }}
            />
          }
        </TableCell>

        {/* Monto */}
        <TableCell sx={{ paddingY: '8px', paddingX: 1, }}>
          <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
            $ {dataSolicitud?.monto_total?.toLocaleString()}
          </Typography>
        </TableCell>

        {/* Fecha Solicitud */}
        <TableCell sx={{ paddingY: '8px', paddingX: 1, }}>
          <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
            {formatearFechaHoraMinuto(dataSolicitud?.fecha_solicitud)}
          </Typography>
        </TableCell>

        {/* Fecha Pago */}
        <TableCell sx={{ paddingY: '8px', paddingX: 1, }}>
          {dataSolicitud?.fecha_pago
            ?
            <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
              {formatearFechaHoraMinuto(dataSolicitud.fecha_pago)}
            </Typography>
            :
            <Chip
              label="No disponible"
              variant="outlined"
              sx={{
                fontSize: '10px',
                fontWeight: '500'
              }}
            />
          }
        </TableCell>

        {(!noPagado) &&
          <TableCell sx={{ paddingX: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            {dataSolicitud?.num_comp_egreso
              ?
              <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
                {dataSolicitud.num_comp_egreso}
              </Typography>
              :
              <Chip
                label="No disponible"
                variant="outlined"
                sx={{
                  fontSize: '10px',
                  fontWeight: '500'
                }}
              />
            }

            {dataSolicitud?.doc_comp_egreso
              ?
              <LightTooltipComponent
                title={'Visualizar comprobante de egreso'}
                placement={'top'}
                children={
                  <IconButton
                    color='primary'
                    children={<DescriptionRoundedIcon />}
                    onClick={() => DocumentoNuevaVentana(dataSolicitud.doc_comp_egreso)}
                  />
                }
              />
              :
              dataSolicitud?.num_comp_egreso ?
                <IconButton disabled children={<DescriptionRoundedIcon />} />
                :
                <></>
            }
          </TableCell>
        }

        {/* Estado pago */}
        <TableCell sx={{ paddingY: '8px', paddingX: 1 }}>
          {((dataSolicitud?.estado == 'Error' || dataSolicitud?.estado == 'Error Banco') && dataSolicitud?.historial_procesos[dataSolicitud?.historial_procesos.length - 1].titulo !== 'Error tiempo espera BANCO') ?
            <LightTooltipComponent
              title={'Error banco, favor revisar en banco'}
              placement={'top'}
              children={
                <Button
                  variant='contained'
                  color='error'
                  sx={{ borderRadius: '1rem' }}
                  onClick={() => confirmarPosibleIngreso('Este pago ya puede estar agregado en banco')}
                >
                  {'Error Banco'}
                </Button>
              }
            />
            :
            (
              (dataSolicitud?.estado == 'Error' || dataSolicitud?.estado == 'Error Banco') && dataSolicitud?.historial_procesos[dataSolicitud?.historial_procesos.length - 1].titulo === 'Error tiempo espera BANCO') ?
              <LightTooltipComponent
                title={'Error banco, favor revisar en banco'}
                placement={'top'}
                children={
                  <Button
                    variant='contained'
                    color='error'
                    sx={{ borderRadius: '1rem' }}
                    onClick={() => confirmarPosibleIngreso('Este pago ya puede estar agregado en banco')}
                  >
                    {'Error Banco'}
                  </Button>
                }
              />
              : dataSolicitud?.estado_sigad == 'Error' ?
                <LightTooltipComponent
                  title={dataSolicitud?.error_mensaje}
                  placement={'top'}
                  children={
                    <Button
                      variant='contained'
                      color='error'
                      sx={{ borderRadius: '1rem' }}
                      onClick={() => encolarSolicitud(dataSolicitud?.error_mensaje)}
                    >
                      <ErrorOutlineIcon fontSize='small' />
                      {dataSolicitud?.estado_sigad === 'Error' ? dataSolicitud?.estado_sigad : dataSolicitud?.estado}
                    </Button>
                  }
                />
                :
                <Chip
                  sx={{
                    fontSize: '12px',
                    fontWeight: '600'
                  }}
                  label={dataSolicitud?.estado_sigad ? dataSolicitud?.estado_sigad : dataSolicitud?.estado}
                  color={colorChipEstado}
                  icon={iconType}
                  variant={variantType}
                />
          }
        </TableCell>

        {/* Cant. Facturas */}
        <TableCell sx={{ paddingY: '8px', paddingX: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }} align='center'>
          <Typography sx={{ fontSize: { xs: '11px', lg: '13px', fontWeight: 'bold' } }}>
            {`${cantidadFacturas}/${dataSolicitud?.detalle?.length}`}
          </Typography>
          {
            pago?.detalle?.length > 0 &&
              pago.detalle.some((item) => item.documento) ?
              <LightTooltipComponent
                title={'Abrir todas las facturas'}
                placement={'top'}
                children={
                  <IconButton
                    color='primary'
                    children={<VisibilityOutlinedIcon color='primary' />}
                    onClick={handleShowDocumento}
                  />
                }
              />
              :
              <></>
            // <IconButton disabled children={<VisibilityOffOutlinedIcon />} />
          }
        </TableCell>

        {/* Insc. Solicitud */}
        <TableCell sx={{ paddingY: '8px', paddingX: 1 }}>
          <InscribirSolicitud
            cargarSolicitudes={cargarSolicitudes}
            dataSolicitud={dataSolicitud}
            setActualizarInscripcion={setActualizarInscripcion}
          />
        </TableCell>

        {/* Editar solicitud */}
        <TableCell sx={{ paddingY: '8px', paddingX: 1 }}>
          <Box sx={{ display: 'flex' }}>
            {dataSolicitud?.estado === 'Pendiente'
              ?
              //Formato para actualizaciones antes de enviar al banco
              <ActualizarSolicitud
                dataSolicitud={dataSolicitud}
                setActualizarInscripcion={setActualizarInscripcion}
                editarSolicitud={true}
              />
              :
              //Formato para actualizaciones luego del proceso del bot bancario exitoso
              // <ActualizarFacturaPendiente
              //   dataSolicitud={dataSolicitud}
              //   cargarSolicitudes={cargarSolicitudes}
              //   editarSolicitud={true}
              //   soloIcono={true}
              // />
              // SE COMENTA LINEA YA QUE DIFERENTES A PENDIENTES DEBE MODIFICARSE EN SECCION DE FACTURAS PENDIENTES
              // SE DEJA ICONO DESHABILITADO
              <LightTooltipComponent
                title='Pago agregado a Banco, realice modificaciÃ³n en facturas pendientes'
                placement={'top'}
                children={
                  <IconButton
                    sx={{ '& :hover': { transition: 'ease-out 0.3s', color: '#FF4842' } }}
                    onClick={pagoRealizado}
                    children={<EditIcon />}
                  />
                }
              />
            }

            {
              (perfil.nombre === 'Contable Banco' || perfil.nombre === 'Gerencia') && (
                <>
                  {
                    (!dataSolicitud.estado_sigad && (dataSolicitud?.estado === "Agregado" || dataSolicitud?.estado === "Agr. Manual")) && (
                      <>
                        {/* Vuelve el estado del dataSolicitud a Pendiente nuevamente */}
                        <RevertirEstadoSolicitud
                          cargarSolicitudes={cargarSolicitudes}
                          dataSolicitud={dataSolicitud}
                          setActualizarInscripcion={setActualizarInscripcion}
                        />

                        {/* Asigna o ingresa el nÃºmero de egreso manualmente */}
                        <IngresarEgresoManual
                          cargarSolicitudes={cargarSolicitudes}
                          dataSolicitud={dataSolicitud}
                          setActualizarInscripcion={setActualizarInscripcion}
                          eliminarSolicitudListado={eliminarSolicitudListado}
                        />
                      </>
                    )
                  }
                </>
              )
            }

            {
              gestionTesoreria &&
              <>
                {
                  tipoRow !== 'confirmacionPago'
                  &&
                  <>
                    {
                      // AnulaciÃ³n cuando es una solicitud por un usuario simple pero no esta cursado
                      (dataSolicitud?.habilitado && dataSolicitud?.estado === 'Pendiente' && dataSolicitud?.traspaso == false) ||

                        //Solo algunos perfiles pueden enviar cuando esta agregado
                        ((perfil.nombre === 'Jefe Contable' || perfil.nombre === 'Contable Banco' || perfil.nombre === 'Gerencia')
                          && dataSolicitud?.habilitado && (dataSolicitud?.estado === 'Agregado' || dataSolicitud?.estado === 'Agr. Manual' || dataSolicitud?.estado === 'Error' || dataSolicitud?.estado === 'Error Banco') && dataSolicitud?.traspaso == false)
                        ?
                        //Cambia el estado Habilitado a False
                        <LightTooltipComponent
                          title='Anular esta solicitud'
                          placement={'top'}
                          children={
                            <IconButton
                              sx={{ '& :hover': { transition: 'ease-out 0.3s', color: '#FF4842' } }}
                              onClick={() => consultarAnularSolicitud()}
                              children={<BlockIcon />}
                            />
                          }
                        />
                        : (!dataSolicitud.habilitado && dataSolicitud?.traspaso == false) &&
                        <LightTooltipComponent
                          title='Eliminar solicitud'
                          placement={'top'}
                          children={
                            <IconButton
                              sx={{ '& :hover': { transition: 'ease-out 0.3s', color: '#FF4842' } }}
                              children={<ClearIcon />}
                              onClick={consultarEliminarSolicitud}
                            />
                          }
                        />
                    }
                  </>
                }

                {
                  !dataSolicitud.habilitado &&
                  <LightTooltipComponent
                    title='Habilitar esta solicitud'
                    placement={'top'}
                    children={
                      <IconButton
                        sx={{ '& :hover': { transition: 'ease-out 0.3s', color: '#00AB55' } }}
                        onClick={() => handleDeletePayment(dataSolicitud, true)}
                        children={<TaskIcon />}
                      />
                    }
                  />
                }
              </>
            }

            {
              dataSolicitud.num_comp_egreso !== '' &&
              //Actualiza la informacion del pago con la data del SIGAD
              <>
                {dataSolicitud.num_comp_egreso &&
                  <LightTooltipComponent
                    title={'Actualizar informaciÃ³n'}
                    placement={'top'}
                    children={
                      <IconButton
                        sx={{ '& :hover': { transition: 'ease-out 0.3s', color: '#4582F0' } }}
                        children={<RestorePageIcon />}
                        onClick={consultarDetail}
                      />
                    }
                  />
                }
              </>

            }


            {
              // dataSolicitud.historial_procesos &&
              <ModalHistorialProcesos dataSolicitud={dataSolicitud} />
            }

            {pago.habilitado == true && pago.estado != 'Pendiente' &&
              <ModalInscripcionAuto dataSolicitud={dataSolicitud} inscribirSolicitud={inscribirSolicitud} />
            }

            {
              dataSolicitud.num_comp_egreso && (dataSolicitud.estado_sigad == 'Terminado' || dataSolicitud.estado_sigad == 'Term. Manual') && dataSolicitud.traspaso == false &&
              //Elimina un egreso ya cursado
              <>
                {(perfil.nombre === 'Jefe Contable' || perfil.nombre === 'Contable Banco' || perfil.nombre === 'Gerencia') && dataSolicitud.habilitado &&
                  <LightTooltipComponent
                    title={'Eliminar Egreso'}
                    placement={'top'}
                    children={
                      <IconButton
                        sx={{ '& :hover': { transition: 'ease-out 0.3s', color: 'error' } }}
                        color='error'
                        children={<DeleteForeverIcon />}
                        onClick={consultarEliminarEgreso}
                      />
                    }
                  />
                }
              </>

            }

            {!open
              ?
              <LightTooltip title='Abrir detalle'>
                <IconButton
                  sx={{ '& :hover': { transition: 'ease-out 0.3s', color: '#00AB55' } }}
                >
                  <KeyboardArrowDownIcon
                    fontSize='large'
                    sx={{ color: '#c4c4c4', transition: 'ease-out 0.6s', cursor: 'pointer' }}
                    onClick={handleOpen}
                  />
                </IconButton>
              </LightTooltip>
              :
              <LightTooltip title='Cerrar detalle'>
                <IconButton
                  sx={{ '& :hover': { transition: 'ease-out 0.3s', color: '#00AB55' } }}
                >
                  <KeyboardArrowDownIcon
                    fontSize='large'
                    sx={{ color: '#c4c4c4', transform: 'rotate(180deg)', transition: 'ease-out 0.6s', cursor: 'pointer' }}
                    onClick={handleOpen}
                  />
                </IconButton>
              </LightTooltip>
            }
          </Box>
        </TableCell>
      </TableRow>

      {
        dataSolicitud?.detalle?.length > 0 &&
        <TableRow>
          <TableCell
            style={{ padding: open === true ? '4px 0' : 0 }}
            colSpan={24}
          >
            <Collapse in={open} timeout='auto' unmountOnExit sx={{ marginLeft: 'auto', marginRight: 'auto' }}>

              <Table aria-label='Cargas' className='tabla' >
                <TableHeader headers={gestionTesoreriaDetalle} />
                <TableBody
                  sx={{
                    boxShadow: '0 2px 2px #e3e3e3'
                  }}
                >
                  {dataSolicitud.detalle.map((detalle, i) => (
                    <RowListadoPagoDetalle detalle={detalle} pago={dataSolicitud} key={i} />
                  ))}
                </TableBody>
              </Table>

            </Collapse>
          </TableCell>
        </TableRow>
      }

      {dataSolicitud?.cuadratura?.length > 0 &&
        <TableRow>
          <TableCell style={{ padding: 0 }} colSpan={12}>
            <Collapse in={open} timeout='auto' unmountOnExit>
              <Box marginLeft={1} marginRight={1} marginBottom={4}>
                <Typography sx={{ ml: 1 }} fontSize='12px'>Cuadre Contable</Typography>
                <Table aria-label='Cuadres contables' className='tabla'>
                  <TableHeader headers={cuadreContable} />
                  <TableBody sx={{ borderRadius: '8px', boxShadow: '0 2px 2px #e3e3e3' }}>
                    {dataSolicitud.cuadratura.map((element, index) =>
                      <RowCuadraturaListadoFacturaPendiente cuadreContable={element} key={index} />)
                    }
                  </TableBody>
                </Table>
              </Box>
            </Collapse>
          </TableCell>
        </TableRow>
      }
    </>
  );
}

export default RowListadoPago;




