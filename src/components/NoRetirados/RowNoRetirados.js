//React
import { useState, useEffect } from 'react';

//Material-ui
import {
  Box,
  Checkbox,
  Grid,
  LinearProgress,
  TableCell,
  TableRow,
  Typography,
  Tooltip
} from "@mui/material"
import WarningIcon from '@mui/icons-material/Warning';
import CheckIcon from '@mui/icons-material/Check';

//ConexiÃ³n
import { getDocumentosDetail } from '@/api';
import { ActualizarDespachoRetirado } from './ActualizarDespachoRetirado';

//Componentes
import { LightTooltip } from '@/components/Tooltip/LightTooltip';

//Custom hooks
//import { useGetOnlyOneData } from '@/hooks/api/home/useGetOnlyOneData';
import { useGetOnlyOneDataRetirado } from '@/hooks/api/home/useGetOnlyOneDataRetirado';

import { formateoFecha } from '@/utils/formateoFecha';

export const RowNoRetirados = ({ despacho, onClickSelected, isSelected, perfil }) => {
  const isItemSelected = isSelected(despacho);
  const { data, fetchData, isFetching } = useGetOnlyOneDataRetirado(despacho)

  const [modalCarpetaCerrado, setModalCarpetaCerrado] = useState(false)
  const [arrayDocumentos, setArrayDocumentos] = useState([]);
  const [dataDespacho, setDataDespacho] = useState(undefined)


  useEffect(() => {
    if (despacho) {
      setDataDespacho(despacho)
    }

    if (despacho?.documentos) {
      const documentosTodos = despacho.documentos
      setArrayDocumentos(documentosTodos)
    }
  }, [despacho])


  useEffect(() => {
    if (data && data.status === 200) {
      const despachoActualizado = data.data[0]
      setDataDespacho(despachoActualizado)
    }
  }, [data])


  useEffect(() => {
    const consultarDespacho = async function () {
      const res = await getDocumentosDetail(despacho?.numero_despacho)
      if (res)
        setArrayDocumentos(res)
    }

    if (modalCarpetaCerrado) {
      setModalCarpetaCerrado(false)
      consultarDespacho()
    }
  }, [modalCarpetaCerrado, despacho])


  return (
    <>

      {isFetching ?
        <TableRow>
          <TableCell sx={{ backgroundColor: '#ECF5FF', borderRadius: 3 }} colSpan={12} align='center' >
            <Typography mb={1}>
              Actualizando despacho
            </Typography>
            <LinearProgress />
          </TableCell>
        </TableRow>
        :
        <TableRow hover sx={{ borderBottom: "1px solid #f4f6f8" }} className="no-print">
          {/* checkbox */}
          <TableCell padding='checkbox' sx={{ paddingY: '6px' }}>
            <Checkbox
              checked={isItemSelected}
              onClick={(event) => onClickSelected(event, despacho)}
            />
          </TableCell>

          {/* despacho */}
          <TableCell sx={{ minWidth: '60px', paddingY: '6px' }} scope='row'>
            <Typography sx={{ fontSize: { xs: '11px', lg: '13px', fontWeight: 'bold' } }}>
              {dataDespacho?.numero_despacho}
            </Typography>
            <Typography sx={{ fontSize: { xs: "10px", lg: "11px", } }}>
              {dataDespacho?.referencia}
            </Typography>
          </TableCell>

          {/* cliente */}
          <TableCell sx={{ minWidth: '90px', paddingY: '6px' }}>
            <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
              {dataDespacho?.nombreCliente ? dataDespacho.nombreCliente : 'Sin Cliente'}
            </Typography>
          </TableCell>

          {/* nave y manifiesto */}
          <TableCell sx={{ paddingY: '6px' }}>
            <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
              {dataDespacho?.nave ? dataDespacho.nave : 'Sin Nave'}
            </Typography>
            <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
              {dataDespacho?.manifiesto ? dataDespacho.manifiesto : 'Sin MFTO'}
            </Typography>
          </TableCell>

          {/* aduana */}
          <TableCell sx={{ paddingY: '6px' }}>
            <Tooltip title={dataDespacho?.tipo_aduana ? dataDespacho.tipo_aduana : ''} placement='top'>
              <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
                {dataDespacho?.AduanaNombre ? dataDespacho.AduanaNombre : 'Sin Aduana'}
              </Typography>
            </Tooltip>
          </TableCell>

          {/* tipo operacion */}
          <TableCell sx={{ paddingY: '6px' }}>
            <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
              {dataDespacho?.tipo_operacion ? dataDespacho.tipo_operacion : ''}
            </Typography>
          </TableCell>

          {/* Fecha recepcion (eliminado)
          <TableCell sx={{ paddingY: '6px' }}>
            <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
              {dataDespacho?.fecha_recepcion && formateoFecha(dataDespacho.fecha_recepcion)}
            </Typography>
          </TableCell>
          */}

          {/* ETA */}
          <TableCell>
            <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
              {dataDespacho?.fecha_estimada_arribo ? formateoFecha(dataDespacho.fecha_estimada_arribo) : 'Sin ETA'}
            </Typography>
            
              <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
              {dataDespacho?.fecha_arribo_efectivo ? formateoFecha(dataDespacho.fecha_arribo_efectivo) : '-'}
              </Typography>
          </TableCell>

          {/* Fecha DIN */}
          <TableCell>
            <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
              {dataDespacho?.fecha_aceptacion_din ? formateoFecha(dataDespacho?.fecha_aceptacion_din) : 'Sin fecha DIN'}
            </Typography>
          </TableCell>

          {/* Fecha Pago */}
          <TableCell>
            <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
              {dataDespacho?.fecha_pago ? formateoFecha(dataDespacho?.fecha_pago) : 'Sin fecha Pago'}
            </Typography>
          </TableCell>

          {/* DÃ­as de retraso */}
          <TableCell>
           <Grid container sx={{justifyContent: 'space-around', flexDirection: 'row', flexGrow: 1}}>
            <Grid item>
              <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
                {dataDespacho?.retraso ?? 'No Disponible'}
              </Typography>
            </Grid>
            { dataDespacho?.alerta?
            <LightTooltip title='MÃ¡s de 4 DÃ­as sin retirar' placement='top'>
            <Grid item>
              {dataDespacho?.alerta && <WarningIcon sx={{color: 'red'}} />}
            </Grid>
            
          </LightTooltip>
          : <LightTooltip title='Despacho actualizado' placement='top'>
          <Grid item>
          {dataDespacho?.retraso == 'Retiro OK' && <CheckIcon sx={{color: 'green'}} />}
          </Grid>
          
          </LightTooltip>}
          </Grid>
          {/* update */}
          </TableCell>
          <TableCell align='center' sx={{ paddingY: '6px'}}>
            <Grid container>
              <ActualizarDespachoRetirado  despacho={dataDespacho ?? despacho} fetchData={fetchData} />
            </Grid>
          </TableCell>

        </TableRow>
      }
    </>
  )
}




