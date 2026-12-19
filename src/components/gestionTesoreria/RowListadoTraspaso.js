//React
import { useState, useEffect } from 'react';

//ConexiÃ³n
import clienteAxios, { cloudEndpoint, storageDocumentUrl } from '@/config/axios';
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
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import { timedSwal } from '@/helpers/swalHelpers';

import TimerIcon from '@mui/icons-material/Timer';
import AndroidIcon from '@mui/icons-material/Android';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import ClearIcon from '@mui/icons-material/Clear';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import DescriptionRoundedIcon from '@mui/icons-material/DescriptionRounded';

//Componentes
import { LightTooltip } from '@/views/MiGestionViewV2/ModificarDespacho/modificarDespacho';
import { formatearFechaHoraMinuto } from '@/components/GenericActions/index';
import TableHeader from '@/components/HeaderTable';

//Complementos
import { getUsuarioLogeado } from '@/utils/getUsuarioLogeado';
import { DocumentoNuevaVentana } from '@/utils/mostrarDocumento';
import { gestionTraspasoDetalle } from '@/utils/headers';
import Swal from 'sweetalert2';
import RowListadoTraspasoDetalle from './RowListadoTraspasoDetalle';
import LightTooltipComponent from '../Tooltip/LightTooltip';
import RevertirEstadoSolicitud from './RevertirEstadoSolicitud';
import ActualizarFacturaPendiente from './ActualizarFacturaPendiente';
import RowCuadraturaListadoFacturaPendiente from './RowCuadraturaListadoFacturaPendiente';
import { askSwal } from '@/helpers/swalHelpers';
import ModalHistorialProcesos from './ModalHistorialProcesos';
import EditIcon from '@mui/icons-material/Edit';
import ActualizarSolicitudTraspaso from './ActualizarSolicitudTraspaso';
import ActualizarSolicitudTraspasoManual from './ActualizarSolicitudTraspasoManual';

const StyledBadge = styled(Badge)(({ theme }) => ({
  '& .MuiBadge-badge': {
    right: -20,
    top: 11,
    border: `2px solid ${theme.palette.background.paper}`,
    padding: '0 4px',
  },
}));


function RowListadoTraspaso({
  cargarSolicitudes,
  gestionTesoreria,
  pago,
  setActualizarData,
  setSolicitudesSeleccionadas,
  solicitudesSeleccionadas,
  proveedorSeleccionado,
  setProveedorSeleccionado,
  noPagado,
  tipoRow,
  setState,
  sumarMontos,
  setSumarMontos,
}) {


  //VARIABLES
  let colorChipEstado
  let iconType
  let variantType
  const { nombres: nombreUsuario, apellidos: apellidoUsuario, perfil } = getUsuarioLogeado
  const nombreUsuarioLogeado = `${nombreUsuario} ${apellidoUsuario}`

  // HOOKS
  // const { post } = useChangePaymentState(() => setActualizarData(true));
  const [open, setOpen] = useState(false);
  const [actualizarInscripcion, setActualizarInscripcion] = useState(false);
  const [checked, setChecked] = useState(false);
  const [cantidadFacturas, setCantidadFacturas] = useState(0)
  const [dataSolicitud, setDataSolicitud] = useState({})
  const [erroDetail, setErroDetail] = useState(false)
  const [loadingDetail, setLoadingDetail] = useState(false)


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
        if (detalle.estado === 'Pagado') cantidad++
      });
      setCantidadFacturas(cantidad)
    }
  }, [pago])


  // FUNCTIONS
  async function consultarDetail() {
    try {
      setLoadingDetail(true)
      const url = '/pagos/search_detail'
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
      text: 'Â¿Desea reprocesar esta solicitud?',
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: 'Si',
      confirmButtonColor: '#2CBA73',
      cancelButtonText: 'No'
    }).then(res => {
      if (res.isConfirmed) {
        if (pago.estado === 'Error' || pago.estado === 'Error Banco') inscribirSolicitud()
      }
    })
  }

  function pagoRealizado() {
    Swal.fire({
      icon: 'info',
      text: 'Para editar informaciÃ³n de pagos realizados ingrese a Facturas Pendientes',
      showCancelButton: true,
      showConfirmButton: false,
      cancelButtonText: 'Volver'
    })
  }


  const activarRobot = async () => {
    let obj = {
      name: "Robot_traspaso",
      robot_admin_id: "64c91d6289ea7dde473b3a6c"
    }
    await clienteAxios.post(
            cloudEndpoint('/robots/robots/start_process'),
      obj
    );
  }

  async function inscribirSolicitud() {
    const solicitud = {
      _id: pago._id,
      usuario: `${nombreUsuario} ${apellidoUsuario}`,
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

    const then = new Date(dataSolicitud.fecha_creacion);
    const now = new Date();

    const msBetweenDates = Math.abs(then.getTime() - now.getTime());

    const daysBetweenDates = msBetweenDates / (24 * 60 * 60 * 1000);

    if (daysBetweenDates < 7) {
      try {

        const response = await clienteAxios.put('traspaso/reenviar_traspaso', solicitud);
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
            }).then(res => res && activarRobot())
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
    const then = new Date(dataSolicitud.fecha_creacion);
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

    const then = new Date(dataSolicitud.fecha_creacion);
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

  //CONDICIONES
  if (pago?.estado) {
    if (pago.estado === 'Pendiente') {
      colorChipEstado = 'default'
      iconType = <AddCircleOutlineIcon />
    } else if (pago?.estado === 'En cola SIGAD') {
      colorChipEstado = 'primary'
      iconType = <TimerIcon />
      variantType = "outlined"
    } else if (pago?.estado === 'Procesando') {
      colorChipEstado = 'warning'
      iconType = <AndroidIcon />
    } else if (pago?.estado === 'Terminado') {
      colorChipEstado = 'primary'
      iconType = <CheckCircleIcon />
    } else if (pago?.estado === 'Error' || pago?.estado === 'Error SIGAD') {
      colorChipEstado = 'error'
      iconType = <ClearIcon />
    }
  }

  function consultarEliminarTraspaso() {
    askSwal(
      'Â¿Desea eliminar este TRASPASO?',
      'El traspaso serÃ¡ eliminada de forma permanente. Si desea continuar confirme con el botÃ³n.',
      handleChangeDeleteETraspaso,
      'Si, eliminar traspaso',
      'Cancelar',
      'warning'
    )
  }


  const handleChangeDeleteETraspaso = async () => {
    let obj = {
      _id: pago?._id,
      usuario: nombreUsuarioLogeado,
    }
    try {
      let response = await clienteAxios.post(cloudEndpoint('/pagos/v2/traspaso/eliminar_traspaso'), obj);
      if (response.status === 200)
        Swal.fire({
          icon: 'warning',
          title: 'Eliminar EGRESO',
          text: 'Haz eliminado el egreso seleccionado.'
        }).then((result) => {
          if (result)
            setActualizarData(true);
        })
      else
        timedSwal('error', 'OcurrÃ­o un error', 'Por favor reintenta.');
    } catch (error) {
      timedSwal('error', 'OcurrÃ­o un error', 'Por favor reintenta.');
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
      >

        {!gestionTesoreria &&
          <>
            {noPagado
              ?
              <TableCell padding='checkbox' sx={{ paddingY: '8px' }}>
                <Checkbox checked={checked} onChange={handleChangeAgregar} />
              </TableCell>
              :
              <TableCell />
            }
          </>
        }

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

        {/* Proveedor */}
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

        {/* Creado por */}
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

        {/* Monto */}
        <TableCell sx={{ paddingY: '8px', paddingX: 1, }}>
          <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
            $ {dataSolicitud?.monto_total?.toLocaleString()}
          </Typography>
        </TableCell>

        {/* Fecha Solicitud */}
        <TableCell sx={{ paddingY: '8px', paddingX: 1, }}>
          <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
            {formatearFechaHoraMinuto(dataSolicitud?.fecha_creacion)}
          </Typography>
        </TableCell>

        {/* Nro. Traspaso */}
        <TableCell sx={{ paddingX: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          {dataSolicitud?.num_comp_traspaso
            ?
            <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
              {dataSolicitud.num_comp_traspaso}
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
          {dataSolicitud?.doc_comp_traspaso
            ?
            <LightTooltipComponent
              title={'Visualizar comprobante de traspaso'}
              placement={'top'}
              children={
                <IconButton
                  color='primary'
                  children={<DescriptionRoundedIcon />}
                  onClick={() => DocumentoNuevaVentana(dataSolicitud.doc_comp_traspaso)}
                />
              }
            />
            :
            dataSolicitud?.num_comp_traspaso ?
              <IconButton disabled children={<DescriptionRoundedIcon />} />
              :
              <></>
          }

        </TableCell>

        {/* Estado pago */}
        <TableCell sx={{ paddingY: '8px', paddingX: 1 }}>
          {dataSolicitud?.estado !== 'Error' && dataSolicitud?.estado !== 'Error Banco'
            ?
            <Chip
              sx={{
                fontSize: '12px',
                fontWeight: '600'
              }}
              label={dataSolicitud?.estado}
              color={colorChipEstado}
              icon={iconType}
              variant={variantType}
            />
            :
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
                  {dataSolicitud?.estado}
                </Button>
              }
            />
          }
        </TableCell>

        {/* Despachos pagados */}
        <TableCell sx={{ paddingY: '8px', paddingX: 1, display: 'flex', justifyContent: 'left', alignItems: 'left' }} align='left'>
          <Typography sx={{ fontSize: { xs: '11px', lg: '13px', fontWeight: 'bold' } }}>
            {`${cantidadFacturas} de ${dataSolicitud?.detalle?.length}`}
          </Typography>
          {/* {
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
          } */}
        </TableCell>
        <TableCell sx={{ paddingY: '8px', paddingX: 1 }}>
          <Box sx={{ display: 'flex' }}>
            <ActualizarSolicitudTraspaso
              dataSolicitud={dataSolicitud}
              setActualizarInscripcion={setActualizarInscripcion}
              editarSolicitud={true}
              cargarSolicitudes={cargarSolicitudes}
            />
            <ActualizarSolicitudTraspasoManual
              dataSolicitud={dataSolicitud}
              setActualizarInscripcion={setActualizarInscripcion}
              editarSolicitud={true}
              cargarSolicitudes={cargarSolicitudes}
            />
            <LightTooltipComponent
              title={'Eliminar Traspaso'}
              placement={'top'}
              children={
                <IconButton
                  sx={{ '& :hover': { transition: 'ease-out 0.3s', color: 'error' } }}
                  color='error'
                  children={<DeleteForeverIcon />}
                  onClick={consultarEliminarTraspaso}
                />
              }
            />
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
            <Collapse in={open} timeout='auto' sx={{ marginLeft: 'auto', marginRight: 'auto' }}>

              <Table aria-label='Cargas' className='tabla' >
                <TableHeader headers={gestionTraspasoDetalle} />
                <TableBody
                  sx={{
                    boxShadow: '0 2px 2px #e3e3e3'
                  }}
                >
                  {dataSolicitud.detalle.map((detalle, i) => (
                    <RowListadoTraspasoDetalle
                      detalle={detalle}
                      pago={dataSolicitud}
                      setSolicitudesSeleccionadas={setSolicitudesSeleccionadas}
                      solicitudesSeleccionadas={solicitudesSeleccionadas}
                      proveedorSeleccionado={proveedorSeleccionado}
                      setProveedorSeleccionado={setProveedorSeleccionado}
                      setSumarMontos={setSumarMontos}
                      sumarMontos={sumarMontos}
                      key={detalle._id} />
                  ))}
                </TableBody>
              </Table>

            </Collapse>
          </TableCell>
        </TableRow>
      }
    </>
  );
}

export default RowListadoTraspaso;

