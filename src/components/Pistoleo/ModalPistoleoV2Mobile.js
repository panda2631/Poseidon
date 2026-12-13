'use client';

import {
  Box,
  Grid,
  IconButton,
  Modal,
  Typography,
  CircularProgress,
  TableRow,
  TableCell,
  TableContainer,
  Table,
  TableHead,
  TextField,
  Button
} from '@mui/material'
import SwipeableDrawer from '@mui/material/SwipeableDrawer';
import { useState } from 'react';
import { LightTooltip } from '@/components/Tooltip/LightTooltip'
import { TableBody } from '@mui/material';
import { formatearFechaRestarHora } from '../GenericActions';
import { timedSwal } from '@/helpers/swalHelpers';
import clienteAxios from '@/config/axios';
import useGetDataPistoleo from '@/hooks/api/home/useGetDataPistoleo';

import SpeakerNotesOffIcon from '@mui/icons-material/SpeakerNotesOff';
import DeleteRoundedIcon from '@mui/icons-material/DeleteRounded';
import MessageIcon from '@mui/icons-material/Message';
import CloseIcon from '@mui/icons-material/Close';
import PersonIcon from '@mui/icons-material/Person';

const style = {
  bgcolor: 'background.paper',
  p: '16px',
};


export const ModalPistoleoV2Mobile = ({ despacho }) => {
  const usuarioLoggeado = JSON.parse(localStorage.getItem('UserLogged'));
  const perfilUsuario = usuarioLoggeado.perfil.nombre

  const [show, setShow] = useState(false);
  const { dataPistoleo, dataNotas, fetchDataPistoleo, isFetching } = useGetDataPistoleo(despacho)
  const [apunte, setApunte] = useState(undefined);//Guarda el nuevo comentario ingresado

  const handleShowPistoleo = () => {
    setShow(true)
    fetchDataPistoleo()
  }


  const handleAddApunte = async () => {
    if (apunte && apunte.length > 0) {
      const id = usuarioLoggeado ? usuarioLoggeado._id : undefined;

      const nuevoApunte = {
        emisor: id,
        tipo: perfilUsuario,
        nota: apunte,
        numero_despacho: despacho.numero_despacho
      };

      const response = await clienteAxios.post('notas', nuevoApunte);
      if (response.status === 200) {
        fetchDataPistoleo()
        setApunte(undefined)
      } else
        timedSwal("error", "Error al enviar", "Ocurrio un error al intentar enviar el comentario, por favor reintente.");
    }
    else
      timedSwal("error", "Ocurrío un error", "No puedes agregar un apunte vacío.");
  }

  const handleChangeApunte = ({ target: { value } }) => {
    setApunte(value);
  }

  async function deleteNota(idNota) {
    const objBorrar = { _id: idNota }
    const response = await clienteAxios.post('/notas/delete', objBorrar)
    if (response.status === 200)
      fetchDataPistoleo()
    else
      timedSwal('error', 'Error al eliminar', 'No pudimos eliminar la nota seleccionada. Intentelo más tarde.')
  }


  const handleChangeClosed = () => {
    setShow(false)
    setApunte(undefined);
  }

  if (!despacho) return null;


  return (
    <>
      <Button sx={{backgroundColor: '#404040'}} variant='contained' onClick={handleShowPistoleo}>
         <MessageIcon/>
      </Button>
      <SwipeableDrawer
           anchor={'bottom'}
           open={show}
           onClose={() => setShow(false)}
         >
        <Box sx={style}>
          {isFetching ?
            (
              <Grid item xs={12} align="center" my={3}>
                <CircularProgress size={70} />
                <Typography sx={{ pt: 3 }}>
                  Cargando
                </Typography>
              </Grid>
            )
            :
            (
              <>
                <Grid container sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography color='primary' sx={{ fontSize: '1.2rem' }}>Información Despacho</Typography>
                </Grid>

                <Grid container xs={12} gap={1} mb={1} sx={{ display: 'flex' }}>
                 <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography xs={6} mr={2} sx={{ fontSize: '12px', fontWeight: 'bold' }}>
                    Numero despacho
                  </Typography>
                  <Typography xs={6} sx={{ fontSize: '11px' }}>
                    {dataPistoleo?.numero_despacho}
                  </Typography>
                 </Grid>
                 <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography xs={6} mr={2} sx={{ fontSize: '12px', fontWeight: 'bold' }}>
                    Referencia
                  </Typography>
                  <Typography xs={6} sx={{ fontSize: '11px' }}>
                    {dataPistoleo?.Referencia ? dataPistoleo?.Referencia : 'No Disponible'}
                  </Typography>
                 </Grid>
                 <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography xs={6} mr={2} sx={{ fontSize: '12px', fontWeight: 'bold' }}>
                    Operación
                  </Typography>
                  <Typography xs={6} sx={{ fontSize: '11px' }}>
                    {dataPistoleo?.Operacion ? dataPistoleo?.Operacion : 'No Disponible'}
                  </Typography>
                 </Grid>
                 <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'space-between'}}>
                  <Typography xs={6} mr={2} sx={{ fontSize: '12px', fontWeight: 'bold' }}>
                    Conocimiento Embarque
                  </Typography>
                  <Typography xs={6} sx={{ fontSize: '11px' }}>
                    {dataPistoleo?.Conocimiento ? dataPistoleo?.Conocimiento : 'No Disponible'}
                  </Typography>
                 </Grid>
                 <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'space-between'}}>
                  <Typography xs={6} mr={2} sx={{ fontSize: '12px', fontWeight: 'bold' }}>
                    Observaciones
                  </Typography>
                  <Typography xs={6} sx={{ fontSize: '11px' }}>
                    {dataPistoleo?.Bultos} / {dataPistoleo?.Observaciones}
                  </Typography>
                 </Grid>
                 <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'space-between'}}>
                  <Typography xs={6} mr={2} sx={{ fontSize: '12px', fontWeight: 'bold' }}>
                    Mercaderia
                  </Typography>
                  <Typography xs={6} sx={{ fontSize: '11px' }}>
                    {dataPistoleo?.Mercaderia ? dataPistoleo?.Mercaderia : 'No Disponible'}
                  </Typography>
                 </Grid>
                </Grid>
                <Grid container xs={12} gap={1} mb={1} sx={{ display: 'flex' }}>
                 <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'space-between'}}>
                  <Typography xs={6} mr={2} sx={{ fontSize: '12px', fontWeight: 'bold' }}>
                    Recepción Pedidor
                  </Typography>
                  <Typography xs={6} sx={{ fontSize: '11px' }}>
                    {dataPistoleo?.Recepcion_Pedidor ? dataPistoleo?.Recepcion_Pedidor : 'No Disponible'}
                  </Typography>
                 </Grid>
                 <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'space-between'}}>
                  <Typography xs={6} mr={2} sx={{ fontSize: '12px', fontWeight: 'bold' }}>
                    Recepción Revisor
                  </Typography>
                  <Typography xs={6} sx={{ fontSize: '11px' }}>
                    {dataPistoleo?.Recepcion_Revisor ? dataPistoleo?.Recepcion_Revisor : 'No disponible'}
                  </Typography>
                 </Grid>
                 <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'space-between'}}>
                  <Typography xs={6} mr={2} sx={{ fontSize: '12px', fontWeight: 'bold' }}>
                    Recepción Verifica
                  </Typography>
                  <Typography xs={6} sx={{ fontSize: '11px' }}>
                    {dataPistoleo?.Recepcion_Verifica ? dataPistoleo?.Recepcion_Verifica : 'No Disponible'}
                  </Typography>
                 </Grid>
                 <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'space-between'}}>
                  <Typography xs={6} mr={2} sx={{ fontSize: '12px', fontWeight: 'bold' }}>
                    Impresión Etiqueta
                  </Typography>
                  <Typography xs={6} sx={{ fontSize: '11px' }}>
                    {dataPistoleo?.Impresion_Etiqueta ? dataPistoleo?.Impresion_Etiqueta : 'No Disponible'}
                  </Typography>
                 </Grid>
                 <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'space-between'}}>
                  <Typography xs={6} mr={2} sx={{ fontSize: '12px', fontWeight: 'bold' }}>
                    Fecha Aceptación
                  </Typography>
                  <Typography xs={6} sx={{ fontSize: '11px' }}>
                    {dataPistoleo?.Fecha_Aceptacion ? dataPistoleo?.Fecha_Aceptacion : 'No Disponible'}
                  </Typography>
                 </Grid>
                </Grid>


                <Grid container gap={1} >

                  {/* Pistoleo */}
                  <Grid item xs={12}>
                    <Typography mb={2} sx={{ fontSize: '1.1rem' }} color='primary'>Seguimiento</Typography>

                    <TableContainer sx={{ maxHeight: 300 }} >
                      <Table size="small" aria-label="a dense table">
                        <TableHead>
                          <TableRow>
                            <TableCell>
                              Usuario
                            </TableCell>
                            <TableCell>
                              Detalle
                            </TableCell>
                            <TableCell sx={{ minWidth: '140px' }}>
                              Fecha
                            </TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {
                            dataPistoleo?.historial?.map((element, i) => (
                              <TableRow
                                key={i}
                                hover
                                sx={{ borderBottom: "1px solid #EFEFEF" }}
                              >
                                <TableCell sx={{ maxWidth: '100px' }} component='th' scope='row'>
                                  <Typography sx={{ fontWeight: 'bold', fontSize: '12px' }}>
                                    {element?.Usuario?.toUpperCase()}
                                  </Typography>
                                </TableCell>
                                <TableCell sx={{ maxWidth: '200px' }}>
                                  {element?.Proceso.trim() === 'PRESENTADO' ?
                                    <Typography sx={{ fontSize: '12px', fontWeight: 'bold' }}>
                                      {element.Proceso}
                                    </Typography>
                                    :
                                    <Typography sx={{ fontSize: '11px' }}>
                                      {element.Proceso}
                                    </Typography>
                                  }
                                </TableCell>
                                <TableCell sx={{ minWidth: '140px' }}>
                                  <Typography sx={{ fontSize: '11px' }}>
                                    {element.Fecha}
                                  </Typography>
                                </TableCell>
                              </TableRow>
                            ))
                          }
                        </TableBody>
                      </Table>
                    </TableContainer>

                  </Grid>

                  {/* Notas */}


                </Grid>
              </>
            )
          }
        </Box>
      </SwipeableDrawer>
    </>
  )
}
