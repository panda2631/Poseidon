import { useState, useEffect, Fragment } from 'react';
import {
  IconButton,
  Grid,
  TableCell,
  TableRow,
  Typography,
  Table,
  TableHead,
  TableBody,
  Collapse,
  Box,
} from '@mui/material'

import WarningIcon from '@mui/icons-material/Warning';

import DisabledByDefaultIcon from '@mui/icons-material/DisabledByDefault';
import { formateoFecha } from '@/utils/formateoFecha';
import ModalHistorial from './ModalHistorial';
import VerDocumentoIcon from './VerDocumentoIcon';
import SubirUnDocumento from './SubirUnDocumento';
import clienteAxios from '@/config/axios';
import { LightTooltip } from '@/views/MiGestionViewV2';

import Swal from 'sweetalert2';
import { timedSwal } from '@/helpers/swalHelpers';
import OpenDetail from '../despachos/OpenDetail';
import clienteAxiosCloud from '@/config/axiosCloud';

export const RowMandatos = ({ cliente, fetchData }) => {

  const [open, setOpen] = useState(false);

  const handleBorrarDocumento = async (tipo) => {
    const response = await clienteAxiosCloud.delete(`/mandatos/mandato`, { data: { id: cliente.id, tipo } })
    if (response.status === 200) {
      Swal.fire({
        icon: 'success',
        title: 'Documento Borrado',
        timer: 3000,
        timerProgressBar: true,
        showConfirmButton: false
      }).then(() => fetchData())
    }
    else {
      timedSwal('error', 'Borrar Documento', 'OcurriÃ³ un error al intentar borrar el documento. Por favor intente otra vez.')
    }

  }

  const handleBorrarDocumentoNoExiste = () => {
    Swal.fire({
      icon: 'info',
      title: 'No existe documento para borrar',
    }).then()
  }

  const handleOpen = () => {
    setOpen(!open);
  }

  return (
    <>
    <Fragment>
      <TableRow hover sx={{ borderBottom: "1px solid #f4f6f8" }} className="no-print">

        {/* CLIENTE */}
        <TableCell sx={{ minWidth: '180px', paddingY: '6px' }} scope='row'>
          <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
            {cliente?.nombre}
          </Typography>
        </TableCell>

        {/* DOCUMENTO IMPORTACIÃ“N */}
        <TableCell sx={{ paddingY: '6px' }}>
          <VerDocumentoIcon documento={cliente?.mandato?.find(item => item.tipo === 'importacion')?.documento} />
        </TableCell>


        {/* DOCUMENTO EXPORTACIÃ“N */}
        <TableCell sx={{ paddingY: '6px' }}>
          <VerDocumentoIcon documento={cliente?.mandato?.find(item => item.tipo === 'exportacion')?.documento} />
        </TableCell>

        {/* ACCIONES */}
        <TableCell align='center' sx={{ paddingY: '6px', maxWidth: '80px' }}>
          <Grid container sx={{ display: 'flex', flexWrap: 'nowrap' }}>

            {/* Subir Documento */}
            <SubirUnDocumento fetchData={fetchData} mandato={cliente?.mandato} cliente={cliente} />

            {cliente.alerta &&
              <Grid item>
                <LightTooltip title="Vencido" placement="top">
                  <IconButton aria-label="delete">
                    <WarningIcon sx={{ color: cliente.alerta ? 'red' : '#FFB700' }} />
                  </IconButton>
                </LightTooltip>
              </Grid>
            }

            {cliente?.mandato &&
              <Grid onClick={handleOpen} sx={{ marginLeft: 'auto' }}>
                <OpenDetail />
              </Grid>
            }

          </Grid>
        </TableCell>
      </TableRow>
      <TableRow>
        <TableCell style={{ padding: 0 }} colSpan={12}>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Box margin={1}>
              <Table aria-label="Contenedores">
                {/* <TableHeader headers={contenedores_operaciones} /> */}
                <TableHead>
                  <TableRow>
                    <TableCell>Documento</TableCell>
                    <TableCell>Tipo Mandato</TableCell>
                    <TableCell>Fecha Subida</TableCell>
                    <TableCell>Subido Por</TableCell>
                    <TableCell>ExpiraciÃ³n</TableCell>
                    <TableCell>Ver</TableCell>
                    <TableCell>Acciones</TableCell>
                  </TableRow>
                </TableHead >
                <TableBody>
                  {cliente?.mandato?.map((doc, i) =>
                    <TableRow key={doc._id}>
                      <TableCell>
                        {doc.tipo === 'importacion' ? 'ImportaciÃ³n' : 'ExportaciÃ³n'}
                      </TableCell>

                      {/* TIPO MANDATO */}
                      <TableCell >
                        <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
                          {doc.tipo_documento? (doc.tipo_documento).toUpperCase() : 'No Disponible'}
                        </Typography>
                      </TableCell>

                      {/* FECHA SUBIDA */}
                      <TableCell >
                        <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
                          {doc.fecha_subida ? formateoFecha(doc.fecha_subida) : 'No Disponible'}
                        </Typography>
                      </TableCell>

                      {/* SUBIDO POR */}
                      <TableCell sx={{ minWidth: '120px' }}>
                        <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
                          {doc.usuario_subida ?? 'No disponible'}
                        </Typography>
                      </TableCell>

                      {/* ExpiraciÃ³n */}
                      <TableCell>
                        <Grid container sx={{ flexDirection: 'row', flexGrow: 1 }}>
                          <Grid item>
                            <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
                              {doc.expiracion === true ? (doc.fecha_expiracion && formateoFecha(doc.fecha_expiracion)) ?? 'No Disponible' : 'No Disponible'}
                            </Typography>
                          </Grid>
                          {doc.alerta &&
                            <LightTooltip title={doc.alerta} placement="top">
                              <Grid item>
                                <WarningIcon sx={{ color: doc.alerta === 'Vencido' ? 'red' : '#FFB700', marginX: '10px' }} />
                              </Grid>
                            </LightTooltip>
                          }
                        </Grid>
                      </TableCell>

                      {/* DOCUMENTO */}
                      <TableCell sx={{ paddingY: '6px' }}>
                        <VerDocumentoIcon documento={doc.documento} />
                      </TableCell>

                      <TableCell align='center' sx={{ paddingY: '6px', minWidth: '210px' }}>
                        <Grid container sx={{ display: 'flex', flexWrap: 'nowrap' }}>

                          {/* Historial Documentos */}
                          <ModalHistorial arrayDocumentos={doc.historial_documentos} />

                          {/* Borrar Documento */}
                          {doc.documento ?
                            <LightTooltip title="Borrar documento" placement="top">
                              <IconButton onClick={() => handleBorrarDocumento(doc.tipo)} aria-label="delete" color="primary">
                                <DisabledByDefaultIcon />
                              </IconButton>
                            </LightTooltip>
                            :
                            <LightTooltip title="No hay documento para borrar" placement="top">
                              <IconButton onClick={() => handleBorrarDocumentoNoExiste()} aria-label="delete">
                                <DisabledByDefaultIcon />
                              </IconButton>
                            </LightTooltip>
                          }

                        </Grid>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
              <Box borderBottom={2} borderColor="#BFC9CA" sx={{ mt: 2 }} />

            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </Fragment>
    </>
  )
}

