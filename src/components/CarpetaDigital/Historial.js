import { Fragment, useEffect, useState } from 'react';

import { carpetaDigitalHistorial } from '@/utils/headers';
import { formatearFechaHoraMinuto } from '../GenericActions';
import { Modal, Box, Table, TableRow, TableCell, Typography, Grid, IconButton, Chip, TableContainer } from '@mui/material'
import TableHeader from '../HeaderTable';
import { CircularProgressBasic, } from '@/components/circularProgress'
import useGetSolicitudesDocumentos from '@/hooks/api/home/useGetSolicitudesDocumentos';

//icons
import SearchOffIcon from '@mui/icons-material/SearchOff';
import CloseIcon from '@mui/icons-material/Close';

//style
const styleBox = {
   position: 'absolute',
   top: '50%',
   left: '50%',
   transform: 'translate(-50%, -50%)',
   width: '70vw',
   // maxHeight: '90vh',
   overflow: 'auto',
   bgcolor: 'background.paper',
   border: '2px solid #fff',
   boxShadow: 24,
   p: 4,
   borderRadius: '8px'
};


const Historial = ({ abrir }) => {
   const [open, setOpen] = useState(false)

   const [params, setParams] = useState({
      numero_despacho: '',
      solicitante: '',
      solicitado: ''
   })

   const { data, cantidadRecibidas, cantidadEnviadas, cargando, error, fetchData } = useGetSolicitudesDocumentos(params)

   useEffect(() => {
      if (abrir) abrirModal()
   }, [abrir])


   function abrirModal() {
      fetchData()
      setOpen(true)
   }


   function cerrarModal() {
      setOpen(false)
   }


   return (
      <Modal open={open} onClose={cerrarModal}>
         <Box sx={styleBox}>
            <Grid container direction={'row'} justifyContent={'space-between'} alignItems={'center'} sx={{ mb: 2 }}>
               <Grid item>
                  <Typography variant='h5' color={'primary'}> Historial de solicitudes</Typography>
               </Grid>
               <Grid item>
                  <IconButton children={<CloseIcon />} onClick={cerrarModal} />
               </Grid>
            </Grid>
            <TableContainer sx={{ maxHeight: '70vh' }}>
               <Table stickyHeader>
                  <TableHeader headers={carpetaDigitalHistorial} />
                  {data?.length > 0 && !cargando
                     ? data.map((item, index) =>
                        <Fragment key={index}>
                           <TableRow>
                              <TableCell>
                                 {item.documentos_solicitados?.[0]}
                              </TableCell>
                              <TableCell>
                                 {formatearFechaHoraMinuto(item.fecha_creacion)}
                              </TableCell>
                              <TableCell>
                                 {item.solicitante}
                              </TableCell>
                              <TableCell>
                                 {item.solicitado}
                              </TableCell>
                              <TableCell>
                                 <Chip
                                    label={item.terminado && !item.anulado ? 'Completada' : item.anulado ? 'Eliminada' : 'Pendiente'}
                                    color={item.terminado && !item.anulado ? 'primary' : item.anulado ? 'warning' : 'default'}
                                 />
                              </TableCell>
                           </TableRow>
                        </Fragment>
                     )
                     : cargando
                        ?
                        <TableRow>
                           <TableCell colSpan={12} height={'100px'} align={'center'}>
                              <CircularProgressBasic />
                           </TableCell>
                        </TableRow>
                        :
                        <TableRow>
                           <TableCell colSpan={12} height={'100px'} align={'center'}>
                              <Typography fontSize={'12px'}><SearchOffIcon /> No encontramos solicitudes en el historial.</Typography>
                           </TableCell>
                        </TableRow>
                  }
               </Table>
            </TableContainer>
         </Box>
      </Modal>
   )
}

export default Historial
