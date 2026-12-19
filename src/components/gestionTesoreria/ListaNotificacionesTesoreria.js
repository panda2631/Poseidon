import { Fragment, useState, useEffect } from 'react'
import { IconButton, Badge, Box, Typography, Divider, List, Grid } from '@mui/material'
import { LightTooltip } from '@/views/MiGestionViewV2';
import { formatearFechaHoraMinuto } from '../GenericActions';
import { isEqual } from 'lodash';
import Scrollbars from '@/components/Scrollbars';
import PopoverMenu from '@/components/PopoverMenu';
import clienteAxios from '@/config/axios';

import NotificationsRoundedIcon from '@mui/icons-material/NotificationsRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';


function ListaNotificacionesTesoreria({ nombreUsuario, actualizarNotificaciones }) {
   const [isOpen, setOpen] = useState(false);
   const [nuevasNotificaciones, setNuevasNotificaciones] = useState(0)
   const [dataNotificaciones, setDataNotificaciones] = useState([])

   async function consultaAPI() {
      const result = await clienteAxios.post('/pagos_logs/top_10', { dirigidoA: nombreUsuario })
      if (result.status === 200) {
         let notificaciones = []
         result?.data?.result?.forEach((notificacion) => {
            notificaciones.push({
               id: notificacion._id,
               usuarioCreacion: notificacion?.usuario_creacion,
               dirigidoA: notificacion?.dirigidoA,
               pagarA: notificacion?.pagar,
               rut: notificacion?.rut,
               banco: notificacion?.banco,
               nroCuenta: notificacion?.num_cuenta,
               montoTotal: notificacion?.monto_total,
               estado: notificacion?.estado,
               fechaCreacion: notificacion?.fecha_creacion
            })
         })

         //Si encuentra nuevas notificaciones muestra un Badge color rojo
         if (isEqual(notificaciones, dataNotificaciones))
            setNuevasNotificaciones(0)
         else
            setNuevasNotificaciones(1)

         setDataNotificaciones(notificaciones)
      }
   }


   useEffect(() => {
      if (isOpen || actualizarNotificaciones) consultaAPI()
   }, [isOpen, actualizarNotificaciones])


   function handleOpen() {
      setOpen(true)
      setNuevasNotificaciones(0)
   }


   function handleClose() {
      setOpen(false)
   }


   return (
      <Fragment>
         <LightTooltip title='Ver las Ãºltimas 10 notificaciones de pagos'>
            <IconButton onClick={handleOpen} variant='outlined'
               children={
                  <>
                     <Badge variant='dot' badgeContent={nuevasNotificaciones} color='error' sx={{ bottom: '10px', left: '30px' }} />
                     <NotificationsRoundedIcon color={isOpen || nuevasNotificaciones > 0 ? 'primary' : 'default'} />
                  </>
               }
            />
         </LightTooltip>

         <PopoverMenu width={400} open={isOpen} onClose={handleClose}>
            <Box sx={{ display: 'flex', alignItems: 'center', py: 1, px: 2.5 }}>
               <Box sx={{ flexGrow: 1 }}>
                  <Typography variant="subtitle1">Notificaciones de pagos</Typography>
               </Box>
               <Box>
                  <IconButton onClick={handleClose}>
                     <CloseRoundedIcon />
                  </IconButton>
               </Box>
            </Box>

            <Divider />

            <Box sx={{ height: 600, overflowY: "auto" }}>
               <Scrollbars>
                  <List disablePadding >
                     {dataNotificaciones.map((notificacion, index) => (
                        <Grid
                           container
                           key={index}
                           sx={{ boxShadow: '1px 1px 6px 1px #aaaaaa', p: 2, borderRadius: '6px' }}
                           fontSize={12}
                        >
                           <Grid item xs={11}>
                              <p> <b>Pagar a:</b> {notificacion.pagarA}</p>
                              <p><b>Monto:</b> ${notificacion.montoTotal?.toLocaleString()}</p>
                              <p><b>Fecha:</b> {formatearFechaHoraMinuto(notificacion.fechaCreacion)}</p>
                              <p><b>Se ha cambiado a estado:</b>  <b>{notificacion.estado}</b></p>
                           </Grid>
                           <Grid item xs={1}>
                              <Badge badgeContent={index + 1} color='primary' sx={{ top: '4px', left: '22px' }} />
                           </Grid>
                        </Grid>
                     ))}
                  </List>
               </Scrollbars>
            </Box>
         </PopoverMenu>
      </Fragment>
   )
}

export default ListaNotificacionesTesoreria
