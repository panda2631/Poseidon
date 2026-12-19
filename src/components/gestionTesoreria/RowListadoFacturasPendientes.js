//React
import { Fragment, useEffect, useState } from 'react';

//ConexiÃ³n
import clienteAxios, { cloudEndpoint, storageDocumentUrl } from '@/config/axios';

//Material-ui
import {
  Badge,
  Box,
  Chip,
  Checkbox,
  Collapse,
  IconButton,
  styled,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Typography,
  Button,
  Menu,
  MenuItem
} from '@mui/material';
import ClearIcon from '@mui/icons-material/Clear';
import TimerIcon from '@mui/icons-material/Timer';
import AndroidIcon from '@mui/icons-material/Android';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import DescriptionRoundedIcon from '@mui/icons-material/DescriptionRounded';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';

//Componentes
import { formatearFechaHoraMinuto } from '@/components/GenericActions/index';
import TableHeader from '@/components/HeaderTable';
import LightTooltipComponent from '../Tooltip/LightTooltip';
import RowListadoPagoDetalle from './RowListadoPagoDetalle';
import ActualizarFacturaPendiente from './ActualizarFacturaPendiente';
import RowCuadraturaListadoFacturaPendiente from './RowCuadraturaListadoFacturaPendiente';

//Complementos
import { askSwal } from '@/helpers/swalHelpers';
import { cuadreContable, gestionTesoreriaDetalle } from '@/utils/headers';
import { DocumentoNuevaVentana } from '@/utils/mostrarDocumento';
import Swal from 'sweetalert2';
import ModalHistorialProcesos from './ModalHistorialProcesos';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import { timedSwal } from '@/helpers/swalHelpers';

const StyledBadge = styled(Badge)(({ theme }) => ({
  '& .MuiBadge-badge': {
    right: -20,
    top: 11,
    border: `2px solid ${theme.palette.background.paper}`,
    padding: '0 4px',
  },
}));


function RowListadoFacturasPendientes({ pago, refreshTable, filtroTerminado }) {
  // HOOKS
  const [open, setOpen] = useState(false);
  const [actualizarInscripcion, setActualizarInscripcion] = useState(false);
  const [updateState, setUpdateState] = useState()
  const [cantidadFacturas, setCantidadFacturas] = useState(0)
  //const [colorEstadoSigad, setColorEstadoSigad] = useState('default')

  const usuarioLogueado = JSON.parse(localStorage.UserLogged)
  const perfilUsuarioLogueado = usuarioLogueado.perfil.nombre
  const nombreUsuarioLogeado = `${usuarioLogueado.nombres} ${usuarioLogueado.apellidos}`


  useEffect(() => {
    if (pago) {
      if (pago.detalle) {
        let cantidad = 0
        pago.detalle.forEach(detalle => {
          if (detalle.num_factura) cantidad++
        });
        setCantidadFacturas(cantidad)
      }
      const estadoPagoSigad = pago.estado_sigad ?? 'Pendiente';

      //if (estadoPagoSigad === 'Pendiente') setColorEstadoSigad('default')
      //if (estadoPagoSigad === 'Egr. Editado') setColorEstadoSigad('warning')
      //if (estadoPagoSigad === 'Terminado' || estadoPagoSigad === 'Term. Manual') setColorEstadoSigad('primary')

      setUpdateState(estadoPagoSigad);
    }
  }, [pago]);


  useEffect(() => {
    if (actualizarInscripcion) {
      refreshTable();
      setActualizarInscripcion(false);
    }
  }, [actualizarInscripcion])


  // FUNCTIONS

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
    }).then(res => res && confirmarPago())
  }


  async function confirmarPago() {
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
            text: 'El estado de las solicitudes no se ha podido actualizar correctamente.'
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
  };


  async function botActivarProcesoSigad() {
    try {
      if (pago.origen && (pago.origen === "valparaiso" || pago.origen === "santiago")) {
        // let objRobotSigad = {
        //   name: 'Proceso_sigad',
        //   robot_admin_id: "61952bf249778dccd528a5e0"
        // };
        let objRobotSigad = {}
        if (pago.origen === "valparaiso") {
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
  }


  function handleOpen() {
    setOpen(!open);
  };

  function consultarCambioTerminadoManual() {
    askSwal(
      'Â¿Cambiar estado?',
      'El estado de esta solicitud serÃ¡ cambiado a Terminado Manual.',
      () => handleModificarEstadoSigad(),
      'Si, continuar',
      'Cancelar',
      'warning'
    )
  }


  async function handleModificarEstadoSigad() {
    const solicitud = {
      _id: pago._id,
      estado_sigad: 'Term. Manual'
    };
    try {
      const response = await clienteAxios.put('pagos', solicitud);
      if (response.status === 200) {
        setUpdateState('Term. Manual');
        if (response.data.status === 404) {
          Swal.fire({
            icon: 'warning',
            title: 'Problemas al actualizar',
            text: 'La solicitud no se ha podido actualizar correctamente.'
          });
          return;
        } else {
          Swal.fire({
            icon: 'success',
            title: 'Solicitud actualizada',
            text: 'La informaciÃ³n ingresada fue actualizada con Ã©xito.'
          })
          refreshTable()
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
              refreshTable()
          })
        else
          timedSwal('error', 'OcurrÃ­o un error', 'Por favor reintenta.');
      } catch (error) {
        timedSwal('error', 'OcurrÃ­o un error', 'Por favor reintenta.');
      }
    }
  }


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


  const [anchorEl, setAnchorEl] = useState(null);
  const openAcciones = Boolean(anchorEl);
  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };


  let iconColorState
  let iconType
  let variantType
  let iconColorStateSIGAD
  let iconTypeSIGAD
  let variantTypeSIGAD

  //CONDICIONES
  if (pago?.estado) {
    if (pago.estado === 'Pendiente') {
      iconColorState = 'default'
      iconType = <AddCircleOutlineIcon />
    } else if (pago?.estado === 'En cola banco') {
      iconColorState = 'primary'
      iconType = <TimerIcon />
      variantType = "outlined"
    } else if (pago?.estado === 'Procesando banco') {
      iconColorState = 'warning'
      iconType = <AndroidIcon />
    } else if (pago?.estado === 'Agr. Manual' || pago.estado === 'Agregado') {
      iconColorState = 'info'
      iconType = <AccountBalanceIcon />
    } else if (pago?.estado === 'Autorizado') {
      iconColorState = 'primary'
      variantType = "outlined"
      iconType = <CheckCircleIcon />
    } else if (pago?.estado === 'Error' || pago?.estado === 'Error Banco') {
      iconColorState = 'error'
      iconType = <ClearIcon />
    }
  }

  if (pago?.estado_sigad) {
    if (pago.estado_sigad === 'En cola SIGAD') {
      iconColorStateSIGAD = 'primary'
      iconTypeSIGAD = <TimerIcon />
      variantTypeSIGAD = "outlined"
    } else if (pago?.estado_sigad === 'Pendiente') {
      iconColorStateSIGAD = 'default'
      iconTypeSIGAD = <AddCircleOutlineIcon />
    } else if (pago?.estado_sigad === 'Procesando SIGAD') {
      iconColorStateSIGAD = 'warning'
      iconTypeSIGAD = <AndroidIcon />
    } else if (pago?.estado_sigad === 'Terminado' || pago?.estado_sigad === 'Term. Manual') {
      iconColorStateSIGAD = 'primary'
      iconTypeSIGAD = <CheckCircleIcon />
    } else if (pago?.estado_sigad === 'Error' || pago?.estado_sigad === 'Error SIGAD') {
      iconColorStateSIGAD = 'error'
      iconTypeSIGAD = <ClearIcon />
    }
  } else {
    iconColorStateSIGAD = 'primary'
    variantTypeSIGAD = "outlined"
  }


  return (
    <Fragment>
      <TableRow
        hover
        sx={!open
          ? { boxShadow: '0 2px 2px #e3e3e3', transition: 'ease-out 0.3s' }
          : { backgroundColor: '#dbead5', transition: 'ease-out 0.3s' }
        }
      >
        {/* Despacho */}
        <TableCell
          sx={{ paddingY: '8px' }}
          scope="row"
        >
          <Typography sx={{ fontSize: { xs: '11px', lg: '13px', fontWeight: 'bold' } }}>
            {pago.detalle?.length > 1
              ?
              (
                <StyledBadge
                  badgeContent={pago.detalle?.length > 1 && `${'+'}${pago.detalle.length - 1}`}
                  color={pago.detalle?.length > 1 ? 'primary' : 'default'}
                >
                  {pago.detalle?.length > 0 && pago.detalle[0].numero_despacho}
                </StyledBadge>
              )
              :
              (
                <>
                  {pago.detalle?.length > 0 && pago.detalle[0].numero_despacho}
                </>
              )
            }
          </Typography>
        </TableCell>

        {/* Pagar a */}
        <TableCell sx={{ paddingY: '8px', }}>
          {pago.pagar ?
            <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
              {pago.pagar}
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
        <TableCell sx={{ paddingY: '8px', }}>
          {pago.usuario_creacion ?
            <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
              {pago.usuario_creacion}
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
        <TableCell sx={{ paddingY: '8px', }}>
          {pago.dirigidoA ?
            <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
              {pago.dirigidoA}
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
        <TableCell sx={{ paddingY: '8px', }}>
          <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
            $ {pago.monto_total?.toLocaleString()}
          </Typography>
        </TableCell>

        {/* Fecha Solicitud */}
        <TableCell sx={{ paddingY: '8px', }}>
          <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
            {formatearFechaHoraMinuto(pago.fecha_solicitud)}
          </Typography>
        </TableCell>

        {/* Comprobante egreso */}
        <TableCell sx={{ paddingX: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          {
            pago.num_comp_egreso
              ?
              <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
                {pago.num_comp_egreso}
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

          {
            pago.doc_comp_egreso &&
            <LightTooltipComponent
              title={'Visualizar comprobante de egreso'}
              placement={'top'}
              children={
                <IconButton
                  color='primary'
                  children={<DescriptionRoundedIcon />}
                  onClick={() => DocumentoNuevaVentana(pago.doc_comp_egreso)}
                />
              }
            />
          }
        </TableCell>

        {/* Estados */}
        <TableCell >
          {
            pago?.estado !== 'Error' && pago?.estado !== 'Error Banco'
              ?
              <LightTooltipComponent
                title={'Estado de pago'}
                placement={'top'}
                children={
                  <Chip
                    sx={{ fontSize: '12px', fontWeight: '600', mt: 0.6 }}
                    label={pago?.estado}
                    color={iconColorState}
                    variant={variantType}
                    icon={iconType}
                  />
                }
              />
              :
              <LightTooltipComponent
                title={pago?.error_mensaje}
                placement={'top'}
                children={
                  <Chip
                    sx={{ fontSize: '12px', fontWeight: '600', mt: 0.6 }}
                    label={pago?.estado}
                    color='error'
                  />
                }
              />
          }

          {
            pago?.estado_sigad !== 'Error'
              ?
              <LightTooltipComponent
                title={'Estado de SIGAD'}
                placement={'top'}
                children={
                  <Chip
                    label={pago?.estado_sigad ? pago?.estado_sigad : "Pendiente"}
                    color={iconColorStateSIGAD}
                    variant={variantTypeSIGAD}
                    icon={iconTypeSIGAD}
                    sx={{ fontSize: '12px', fontWeight: '600', mt: 0.6 }}
                  />
                }
              />
              :
              <LightTooltipComponent
                title={pago?.error_mensaje}
                placement={'top'}
                children={
                  <Button
                    variant='contained'
                    color='error'
                    sx={{ borderRadius: '1rem', fontSize: 12 }}
                    onClick={() => encolarSolicitud(pago.error_mensaje)}
                  >
                    <ErrorOutlineIcon fontSize='small' />
                    Error
                  </Button>
                }
              />
          }
        </TableCell>

        {/* Cant. Facturas */}
        <TableCell sx={{ paddingY: '8px', paddingX: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }} align='center'>
          <Typography sx={{ fontSize: { xs: '11px', lg: '13px', fontWeight: 'bold' } }}>
            {`${cantidadFacturas}/${pago.detalle?.length}`}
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

        {/* MOTIVO */}
        <TableCell sx={{ paddingY: '8px', }} align='center'>
          {pago.motivo
            ?
            <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
              {pago.motivo}
            </Typography>
            :
            <Chip label='No Disponible' sx={{ fontSize: 12 }} />
          }
        </TableCell>

        {/* ACCIONES */}
        <TableCell sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <LightTooltipComponent
            title='Acciones'
            placement='top'
            children={
              <IconButton
                aria-label="more"
                aria-controls={openAcciones ? 'long-menu' : undefined}
                aria-expanded={openAcciones ? 'true' : undefined}
                aria-haspopup="true"
                onClick={handleClick}
              >
                <MoreVertIcon />
              </IconButton>
            }
          />

          <Menu
            anchorEl={anchorEl}
            open={openAcciones}
            onClose={() => setAnchorEl(null)}
            MenuListProps={{ 'aria-labelledby': 'basic-button', }}
          >
            {/* EDITAR EGRESO */}
            <ActualizarFacturaPendiente
              dataSolicitud={pago}
              setActualizarInscripcion={setActualizarInscripcion}
              editarSolicitud={true}
            />

            {/* TERMINADO MANUAL */}
            {
              (!filtroTerminado && perfilUsuarioLogueado === 'Gerencia' || perfilUsuarioLogueado === 'Jefe contable' || perfilUsuarioLogueado === 'Contable Banco') &&

              <MenuItem
                disabled={updateState === 'Term. Manual'}
                onClick={consultarCambioTerminadoManual}
                sx={{ fontSize: 14 }}
              >
                Terminado Manual
              </MenuItem>
            }
            {/* TERMINADO MANUAL */}
            {
              (filtroTerminado && perfilUsuarioLogueado === 'Gerencia' || perfilUsuarioLogueado === 'Jefe contable' || perfilUsuarioLogueado === 'Contable Banco') &&

              <MenuItem
                disabled={updateState === 'Term. Manual'}
                onClick={consultarCambioTerminadoManual}
                sx={{ fontSize: 14 }}
              >
                Eliminar
              </MenuItem>
            }
          </Menu>

          {
            pago.num_comp_egreso && pago.estado_sigad == 'Terminado' &&
            //Elimina un egreso ya cursado
            <>
              {perfilUsuarioLogueado === 'Jefe Contable' || perfilUsuarioLogueado === 'Contable Banco' || perfilUsuarioLogueado === 'Gerencia' && pago.habilitado &&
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

          {
            // pago.historial_procesos &&
            <ModalHistorialProcesos dataSolicitud={pago} />
          }

          <KeyboardArrowDownIcon
            fontSize='large'
            style={{ color: '#c4c4c4', cursor: 'pointer', transition: 'ease-out 0.6s' }}
            sx={open ? { transform: 'rotate(180deg)' } : {}}
            onClick={handleOpen}
          />
        </TableCell>
      </TableRow>
      {pago?.detalle?.length > 0 &&
        <TableRow>
          <TableCell style={{ padding: 0 }} colSpan={12}>
            <Collapse in={open} timeout='auto' unmountOnExit>
              <Box sx={{ mb: 1, mx: 1 }}>
                <Table aria-label='Cargas' className='tabla'>
                  <TableHeader headers={gestionTesoreriaDetalle} />
                  <TableBody
                    sx={{
                      borderRadius: '8px',
                      boxShadow: '0 2px 2px #e3e3e3'
                    }}
                  >
                    {pago.detalle.map((detalle, i) => (
                      <RowListadoPagoDetalle detalle={detalle} key={i} />
                    ))}
                  </TableBody>
                </Table>
              </Box>
            </Collapse>
          </TableCell>
        </TableRow>
      }

      {pago?.cuadratura?.length > 0 &&
        <TableRow>
          <TableCell style={{ padding: 0 }} colSpan={12}>
            <Collapse in={open} timeout='auto' unmountOnExit>
              <Box marginLeft={1} marginRight={1} marginBottom={4}>
                <Typography sx={{ ml: 1 }} fontSize='12px'>Cuadre Contable</Typography>
                <Table aria-label='Cuadres contables' className='tabla'>
                  <TableHeader headers={cuadreContable} />
                  <TableBody sx={{ borderRadius: '8px', boxShadow: '0 2px 2px #e3e3e3' }}>
                    {pago.cuadratura.map((element, index) =>
                      <RowCuadraturaListadoFacturaPendiente cuadreContable={element} key={index} />)
                    }
                  </TableBody>
                </Table>
              </Box>
            </Collapse>
          </TableCell>
        </TableRow>
      }
    </Fragment>
  );
}

export default RowListadoFacturasPendientes;

