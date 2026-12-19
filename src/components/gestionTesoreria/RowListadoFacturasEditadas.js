//React
import { useState, useEffect } from 'react';

//ConexiÃ³n
import clienteAxios, { storageDocumentUrl } from '@/config/axios';
import tenant from '@/tenants';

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
  styled,
  IconButton,
  Button,
  LinearProgress,
  Modal
} from '@mui/material';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { purple } from '@mui/material/colors';

import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import DescriptionRoundedIcon from '@mui/icons-material/DescriptionRounded';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';

//Componentes
import { LightTooltip } from '@/views/MiGestionViewV2/ModificarDespacho/modificarDespacho';
import { formatearFechaHoraMinuto } from '@/components/GenericActions/index';
import TableHeader from '@/components/HeaderTable';

//Complementos
import { getUsuarioLogeado } from '@/utils/getUsuarioLogeado';
import { gestionTesoreriaDetalle, cuadreContable } from '@/utils/headers';
import Swal from 'sweetalert2';
import RowListadoPagoDetalle from './RowListadoPagoDetalle';
import LightTooltipComponent from '../Tooltip/LightTooltip';
import { askSwal } from '@/helpers/swalHelpers';
import ModalHistorialProcesos from './ModalHistorialProcesos';
import ModalFacturaRevision from './ModalFacturaRevision';
import { DocumentoNuevaVentana } from '@/utils/mostrarDocumento';

const StyledBadge = styled(Badge)(({ theme }) => ({
  '& .MuiBadge-badge': {
    right: -20,
    top: 11,
    border: `2px solid ${theme.palette.background.paper}`,
    padding: '0 4px',
  },
}));

const theme = createTheme({
  palette: {
    primary: {
      main: purple[800],
    }
  },
});


function RowListadoFacturasEditadas({
  cargarSolicitudes,
  gestionTesoreria,
  pago,
  setActualizarData,
  tipoRow,
  setState,
}) {


  //VARIABLES
  let colorChipEstado
  const { nombres: nombreUsuario, apellidos: apellidoUsuario, perfil } = getUsuarioLogeado
  const nombreUsuarioLogeado = `${nombreUsuario} ${apellidoUsuario}`

  // HOOKS
  const [open, setOpen] = useState(false);
  const [actualizarInscripcion, setActualizarInscripcion] = useState(false);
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
        if (detalle.num_factura) cantidad++
      });
      setCantidadFacturas(cantidad)
    }
  }, [pago])


  // FUNCTIONS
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
  
  //CONDICIONES
  if (pago?.estado_revicion === 'Pendiente') {
      colorChipEstado = 'primary'
  } else if (pago?.estado_revicion === 'Aprobado') {
    colorChipEstado = 'info'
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


        {/* Estado pago */}
        <TableCell sx={{ paddingY: '8px', paddingX: 1 }}>
          <ThemeProvider theme={theme}>
            <Chip
              sx={{
                fontSize: '12px',
                fontWeight: '600'
              }}
              label={dataSolicitud?.estado_revicion === 'Pendiente' ? 'No Revisado' : dataSolicitud.estado_revicion}
              color={colorChipEstado}
            />          
            </ThemeProvider>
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
          {dataSolicitud?.estado_revicion === 'Pendiente' && <ModalFacturaRevision dataSolicitud={dataSolicitud} setActualizarData={setActualizarData} />}
        </TableCell>

        {/* Editar solicitud */}
        <TableCell sx={{ paddingY: '8px', paddingX: 1 }}>
          <Box sx={{ display: 'flex' }}>
                     
            
            {
              // dataSolicitud.historial_procesos &&
              <ModalHistorialProcesos dataSolicitud={dataSolicitud} />
            }

            {!open
              ?
              <LightTooltip title='Abrir detalle'>
                <IconButton
                  sx={{ '& :hover': { transition: 'ease-out 0.3s', color: '#00AB55' } }}
                  onClick={handleOpen}
                >
                  <KeyboardArrowDownIcon
                    fontSize='large'
                    sx={{ color: '#c4c4c4', transition: 'ease-out 0.6s', cursor: 'pointer' }}
                  />
                </IconButton>
              </LightTooltip>
              :
              <LightTooltip title='Cerrar detalle'>
                <IconButton
                  sx={{ '& :hover': { transition: 'ease-out 0.3s', color: '#00AB55' } }}
                  onClick={handleOpen}
                >
                  <KeyboardArrowDownIcon
                    fontSize='large'
                    sx={{ color: '#c4c4c4', transform: 'rotate(180deg)', transition: 'ease-out 0.6s', cursor: 'pointer' }}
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

      
    </>
  );
}

export default RowListadoFacturasEditadas;

