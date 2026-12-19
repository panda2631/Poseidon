"use client";


import tenant from '@/tenants';
//React
import { useState, useEffect } from 'react';

//Material-ui
import {
  Chip,
  Grid,
  LinearProgress,
  TableCell,
  TableRow,
  Typography,
  Tooltip
} from '@mui/material'
import WarningIcon from '@mui/icons-material/Warning';
import HighlightOffIcon from '@mui/icons-material/HighlightOff';

//ConexiÃ³n
//import { getDocumentosDetail } from '@/api';

//Componentes
import { LightTooltip } from '@/views/MiGestionViewV2';
import Swal from 'sweetalert2';

//Custom hooks
//import { useGetOnlyOneData } from '@/hooks/api/home/useGetOnlyOneData';

import { formatearFechaISO } from '../GenericActions';
import UploadDocument from '../uploadDocument';
import clienteAxios from '@/config/axios';
// import ModalHistorial from '@/components/Exportacion/ModalHistorialExpo';

export const RowAforo = ({ despacho, fetchData, usuario, index }) => {
  // const { data, fetchData, isFetching } = useGetOnlyOneData(despacho)

  // const [modalCarpetaCerrado, setModalCarpetaCerrado] = useState(false)
  // const [arrayDocumentos, setArrayDocumentos] = useState([]);
  const [dataDespacho, setDataDespacho] = useState(despacho)
  const [openModal, setOpenModal] = useState(false);

  async function uploadFile(file) {
    const fileExt = file.name.split('.').pop();
    const name = file.name.split('.').shift();
    const body = new FormData();
    body.append('filename', name);
    body.append('extension', fileExt);
    body.append('file', file);
    const res = await clienteAxios.post(
      'file/upload',
      body,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    if (res.data.status === 200) {
      confirmarAforo(res.data.url)
      // setDataDespacho({ ...despacho, aforo: { ...despacho.aforo, documento_aforo: { url: res.data.url } } });
    } else {
      Swal.fire({
        icon: 'warning',
        title: 'Carga Erronea',
        text: 'No se pudo subir el archivo seleccionado, por favor intente nuevamnete.'
      })
    }
  }

  function handleShowDocumento() {
    if (dataDespacho?.aforo?.documento_aforo?.url) {
      const url = dataDespacho?.aforo?.documento_aforo?.url;
      let name_url = url.split('/o/').pop().split('?').shift();
      let visualizar_url = `${tenant.storage.documentsBaseUrl}/${name_url}`
      window.open(visualizar_url, '_blank').focus();
    }
  }

  const confirmarAforo = async (documento) => {
    try {
      let params = {
        "_id": despacho?._id,
        "usuario_subida": usuario,
        "url": documento
      }
      const response = await clienteAxios.put('/aforo/subida_documento', params);
      if (response.status === 200) {
        Swal.fire({
          icon: 'success',
          title: 'Aforo confirmado',
          text: 'El aforo ha sido confirmado con Ã©xito.',
        }).then(res => {
          if (res) {
            // setShow(false);
            // borrarDatos();
            fetchData()
          }
        });
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Aforo No Confirmado',
          text:
            'Ocurrio un error al intentar confirmar el aforo. Intente nuevamente.',
        });
      }
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Ocurrio un error',
        text:
          'Lo sentimos, no hemos podido confirmar el aforo en estos momentos. Intente mÃ¡s tarde.',
      });
    }
  }


  return (
    <>

    <TableRow hover sx={{ borderBottom: "1px solid #f4f6f8" }} className="no-print">

      {/* despacho */}
      <TableCell sx={{ minWidth: '60px', paddingY: '6px' }} scope='row'>
        <Typography sx={{ fontSize: { xs: '11px', lg: '13px', fontWeight: 'bold' } }}>
          {dataDespacho?.numero_despacho ?? '-'}
        </Typography>
        <Typography sx={{ fontSize: { xs: "10px", lg: "11px", } }}>
          {dataDespacho?.referencia}
        </Typography>
      </TableCell>

      {/* tipo operacion */}
      <TableCell sx={{ minWidth: '100px', paddingY: '6px' }}>
        <Typography sx={{ fontSize: { xs: "11px", lg: "11px", } }}>
          {dataDespacho?.tipo_operacion}
        </Typography>
      </TableCell>

      {/* cliente */}
      <TableCell sx={{ minWidth: '90px', paddingY: '6px' }}>
        <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
          {dataDespacho?.nombreCliente ? dataDespacho.nombreCliente : 'Sin Cliente'}
        </Typography>
      </TableCell>

      {/* aduana */}
      <TableCell sx={{ paddingY: '6px' }}>
        <Tooltip title={dataDespacho?.AduanaNombre ? dataDespacho.AduanaNombre : ''} placement='top'>
          <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
            {dataDespacho?.AduanaNombre ? dataDespacho.AduanaNombre : '-'}
          </Typography>
        </Tooltip>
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

      {/* tipo aforo */}
      <TableCell sx={{ paddingY: '6px' }}>
        <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
          {dataDespacho?.aforo?.tipo_aforo ? dataDespacho.aforo.tipo_aforo : ''}
        </Typography>
      </TableCell>


      {/* Fecha  */}
      <TableCell>
        <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
          {dataDespacho?.aforo?.fecha_aforo ? formatearFechaISO(dataDespacho?.aforo.fecha_aforo) : 'Sin fecha'}
        </Typography>
      </TableCell>



      {/* Documento */}
      <TableCell>
        {/* <Grid container sx={{ justifyContent: 'space-around', flexDirection: 'row', flexGrow: 1 }}>
          <Grid item> */}
        {despacho?.aforo?.documento_aforo?.url
          ?
          <LightTooltip title='Ver documento' placement='top'>
            <Chip
              id={`seeImage${index}`}
              color='primary'
              sx={{ ml: 0, color: '#FFF', width: 65, fontWeight: 'bold' }}
              label='Ver'
              onClick={handleShowDocumento}
              deleteIcon={<HighlightOffIcon />}
            // onDelete={eliminarDocumento}
            />
          </LightTooltip>
          :
          <UploadDocument toggler={openModal} setToggler={setOpenModal} fn={uploadFile} tooltip={"Confirmar aforo"} />
        }
        {/* </Grid>
        </Grid> */}
      </TableCell>

      {/* Status */}
      <TableCell align='center' sx={{ paddingY: '6px' }} >
        {dataDespacho?.aforo?.aforo_informado === false ?
          <LightTooltip title='Sin confirmar' placement='top'>
            <WarningIcon sx={{ color: 'red' }} />
          </LightTooltip>
          :
          null
        }
      </TableCell>

    </TableRow>
    </>
  )
}





