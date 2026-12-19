//React
import { useState } from 'react';

//Material-ui
import {
  TableRow,
  TableCell,
  Chip,
  IconButton,
  Typography,
  Button
} from '@mui/material';

import { makeStyles } from '@/utils/makeStylesCompat';
import { appUrl, storageDocumentUrl } from '@/config/axios';

import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import LightTooltipComponent from '../Tooltip/LightTooltip';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

//Componentes
import { LightTooltip } from '@/views/MiGestionViewV2';
import { fechaSeparadorBarraDDMMYYYY } from '@/components/GenericActions/index';
import UploadDocumentoListadoPrincipal from './UploadDocumentoListadoPrincipal';


function RowListadodetalleDetalle({ detalle, pago, key: index, cargarSolicitudes }) {
  const [open, setOpen] = useState(false);
  const [openSubirFactura, setOpenSubirFactura] = useState(false)

  function handleOpen() {
    setOpen(!open);
  }

  function handleShowDuplicado() {
    //console.log('si entro')
    if (detalle.id_duplicado) {
      const id_duplicado = detalle.id_duplicado;
      let visualizar_url = appUrl(`/consulta-duplicado/${id_duplicado}`)
      //console.log(visualizar_url);
      window.open(visualizar_url, '_blank').focus();
      // setError(false);
    }
    else {
      //console.log('no entro')
    }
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

  const useStyles = makeStyles((theme) => ({
    duplicateDetail: {
      background: "#FFE493  !important",
    }})
  )

  const classes = useStyles();

  const showColor = () => {
    if (detalle.id_duplicado) {
      return classes.duplicateDetail;
    }
  }

  return (
    <TableRow
      hover
      sx={{ align: 'left', borderBottom: '1px solid #f4f6f8', transition: 'ease-out 0.6s' }}
      className={showColor()}
    >

      {/* Despacho */}
      {
        (detalle.numero_despacho && detalle.id_duplicado) ?
        <>
          <TableCell sx={{ paddingY: '8px' }}>
              <LightTooltipComponent
                title={'Haz click para ir al pago duplicado'}
                placement={'top'}
              children={
                <Button
                  variant='contained'
                  color='error'
                  onClick={handleShowDuplicado}
                  sx={{ fontSize: { xs: '11px', lg: '12px', }, borderRadius: '0.5rem' }}
                >
                  {detalle?.numero_despacho ? detalle?.numero_despacho  : "Ha ocurrido un error"}
                </Button>
              }
              />
          </TableCell>
        </> : 
        <>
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
        </>
      }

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

      {/* COD. Factura */}
      <TableCell sx={{ paddingY: '8px' }}>
        {detalle.cod_factura ?
          <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
            {detalle.cod_factura}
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
      {
        (detalle.num_factura && detalle.id_duplicado) ?
        <>
          <TableCell sx={{ paddingY: '8px' }}>
              <LightTooltipComponent
                title={'Haz click para ir al pago duplicado'}
                placement={'top'}
              children={
                <Button
                  variant='contained'
                  color='error'
                  onClick={handleShowDuplicado}
                  sx={{ fontSize: { xs: '11px', lg: '12px', }, borderRadius: '0.5rem' }}
                >
                  {detalle?.num_factura ? detalle?.num_factura  : "Ha ocurrido un error"}
                </Button>
              }
              />
          </TableCell>
        </> : 
        <>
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
        </>
      }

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
  );
}

export default RowListadodetalleDetalle;

