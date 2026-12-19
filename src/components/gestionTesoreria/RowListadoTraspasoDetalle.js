//React
import { useState } from 'react';
import { storageDocumentUrl } from '@/config/axios';

//Material-ui
import {
  TableRow,
  TableCell,
  Chip,
  Checkbox,
  IconButton,
  Typography
} from '@mui/material';

import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import Swal from 'sweetalert2';

//Componentes
import { LightTooltip } from '@/views/MiGestionViewV2';
import { fechaSeparadorBarraDDMMYYYY } from '@/components/GenericActions/index';

function RowListadoTraspasoDetalle({
  detalle,
  pago,
  key: index,
  cargarSolicitudes,
  solicitudesSeleccionadas,
  setSolicitudesSeleccionadas,
  proveedorSeleccionado,
  setProveedorSeleccionado,
  sumarMontos,
  setSumarMontos }) {

  const [open, setOpen] = useState(false);
  const [checked, setChecked] = useState(false);

  function handleOpen() {
    setOpen(!open);
  }

  function handleShowDocumento() {
    if (detalle.documento) {
      const url = detalle.documento;
      let name_url = url.split('/o/').pop().split('?').shift();
      let visualizar_url = storageDocumentUrl(decodeURIComponent(name_url))
      window.open(visualizar_url, '_blank').focus();
      // setError(false);
    }
    else {
      // setError(true);
    }
  }
  // function handleChangeAgregar() {
  //   if (checked) {
  //     setChecked(false);
  //     const solicitudesActualizadas = solicitudesSeleccionadas.filter(el => el !== detalle._id);
  //     setSolicitudesSeleccionadas(solicitudesActualizadas);
  //     setSumarMontos(sumarMontos - detalle.monto);
  //     if (solicitudesActualizadas.length <= 0) setProveedorSeleccionado("");
  //   } else {
  //     if (proveedorSeleccionado && proveedorSeleccionado !== detalle.nombreCliente) {
  //       setChecked(false)
  //       Swal.fire({
  //         icon: 'error',
  //         title: 'No seleccionado',
  //         text: 'Debe seleccionar pagos del mismo proveedor.',
  //       });
  //     } else {
  //       setChecked(true);
  //       setSolicitudesSeleccionadas([...solicitudesSeleccionadas, detalle._id]);
  //       setSumarMontos(sumarMontos + detalle.monto);
  //       setProveedorSeleccionado(detalle.nombreCliente);
  //     }
  //   }
  //   ;
  // };

  return (
    <>
    <TableRow
      hover
      sx={{ align: 'left', borderBottom: '1px solid #f4f6f8', transition: 'ease-out 0.6s' }}
    >
      {/* {detalle.estado === 'Pendiente' ?
        <TableCell padding='checkbox' sx={{ paddingY: '8px' }}>
          <Checkbox checked={checked} onChange={handleChangeAgregar} />
        </TableCell>
        : 
        <TableCell padding='checkbox' sx={{ paddingY: '8px' }}>          
        </TableCell>
      } */}

      {/* Despacho */}
      <TableCell sx={{ paddingY: '8px' }}>
        {detalle.numero_despacho ?
          <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
            {detalle.numero_despacho}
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

      {/* Cliente */}
      <TableCell sx={{ paddingY: '8px' }}>
        {detalle.nombreCliente ?
          <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
            {detalle.nombreCliente}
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

      {/* Detalle */}
      <TableCell sx={{ paddingY: '8px' }}>
        {detalle.tipo_solicitud ?
          <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
            {detalle.tipo_solicitud}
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


      {/* Nro. Factura */}
      <TableCell sx={{ paddingY: '8px' }}>
        {detalle.num_factura ?
          <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
            {detalle.num_factura}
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

      {/* Fecha Factura */}
      <TableCell sx={{ paddingY: '8px' }}>
        {detalle.fecha_factura ?
          <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
            {fechaSeparadorBarraDDMMYYYY(detalle.fecha_factura)}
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
      <TableCell sx={{ paddingY: '8px', width: 120 }}>
        {detalle.monto ?
          <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
            $ {detalle.monto.toLocaleString()}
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

      {/* Estado */}
      <TableCell sx={{ paddingY: '8px', width: 120 }}>

        <Chip
          label={detalle.estado}
          variant="outlined"
          sx={{
            fontSize: '12px',
            fontWeight: '600'
          }}
        />
      </TableCell>

      <TableCell sx={{ paddingY: '8px' }}>
        {detalle.documento
          ?
          <LightTooltip title='Visualizar documento en una nueva pestaÃ±a.'>
            <IconButton onClick={handleShowDocumento} children={<VisibilityOutlinedIcon color='primary' />} />
          </LightTooltip>
          :
          <IconButton disabled children={<VisibilityOffOutlinedIcon />} />
        }

        {/* <UploadDocumentoListadoPrincipal
          openModal={openSubirFactura}
          setOpenModal={setOpenSubirFactura}
          detalle={detalle}
          pago={pago}
          cargarSolicitudes={cargarSolicitudes}
          indexDetalle={index}
        /> */}
      </TableCell>

    </TableRow>
    </>
  );
}

export default RowListadoTraspasoDetalle;

