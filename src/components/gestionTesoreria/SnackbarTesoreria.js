import React, { Fragment, useEffect, useRef, useState } from 'react'
import tenant from '@/tenants'
import {
   Button, Snackbar, Alert, Fade, Badge, Icon, Tooltip, Divider,
   Typography, Box, List, ListSubheader, IconButton
} from '@mui/material'
import { Stack } from '@mui/material'

import { sub } from 'date-fns'
import clienteAxios from '@/config/axios'
import BSON from 'bson'
import * as Realm from 'realm-web'
import { timedSwal } from '@/helpers/swalHelpers'


const appId = tenant.auth.realmAppId;
const appConfig = {
   id: appId,
   timeout: 10000,
};
let app;
let client;
let db;
let watch;

// ----------------------------------------------------------------------

function closingRealm() {
   app.users.map(async (user, index) => {
      user.logOut();
      app.removeUser(user);
   })

   watch = null;
}

function relistening(nombreUsuario, setNotifications, setNewNotification) {
   if (nombreUsuario) {
      app = new Realm.App(appConfig);

      if (app.users.length > 0) {
         app.users.map(async (user, index) => {
            user.logOut();
            app.removeUser(user);
         })
      }

      app.logIn(Realm.Credentials.anonymous()).then((user) => {
         client = app?.currentUser?.mongoClient("mongodb-atlas");
         db = client?.db("myFirstDatabase");

         let options = {
            filter: {
               operationType: "insert"
            }
         };

         watch = db?.collection("pagos_logs").watch(options);
         nextUpdate();

         function nextUpdate() {
            if (watch) {
               watch.next().then((result) => {
                  let notif = result?.value?.fullDocument;
                  let notificacion = {
                     id: new BSON.ObjectID(notif?._id)?.toString(),
                     usuarioCreacion: notif?.usuario_creacion,
                     dirigidoA: notif?.dirigidoA,
                     pagarA: notif?.pagar,
                     rut: notif?.rut,
                     banco: notif?.banco,
                     nroCuenta: notif?.num_cuenta,
                     montoTotal: notif?.monto_total,
                     estado: notif?.estado,
                     fechaCreacion: notif?.fecha_creacion,
                     errorMsj: notif?.error_mensaje
                  }

                  if (result?.value?.operationType === "insert" && notif.dirigidoA && notif.pagar && notif.estado) {
                     setNotifications((n) => {
                        let arr = Array.isArray(n) ? [...n] : [];
                        arr.unshift(notificacion);
                        return arr
                     });
                     setNewNotification(notificacion);
                  }
                  nextUpdate();
               });
            }
            else {
               timedSwal('error', 'Notificaciones relistening', 'Not Listening')
            }
         }
      });
   }
}


function SnackBarTesoreria({ nombreUsuario, setActualizarNotificaciones }) {
   const [notifications, setNotifications] = useState([])
   const [newNotification, setNewNotification] = useState(undefined)

   const anchorRef = useRef(null)
   const [isOpen, setOpen] = useState(false);

   useEffect(() => {
      const consultaAPI = async () => {
         const response = await clienteAxios.post('/pagos_logs/top_10', { dirigidoA: nombreUsuario })

         if (response.status === 200) {
            let notifs = []
            response?.data?.result?.forEach((notif) => {
               notifs.push({
                  id: notif._id,
                  usuarioCreacion: notif?.usuario_creacion,
                  dirigidoA: notif?.dirigidoA,
                  pagarA: notif?.pagar,
                  rut: notif?.rut,
                  banco: notif?.banco,
                  nroCuenta: notif?.num_cuenta,
                  montoTotal: notif?.monto_total,
                  estado: notif?.estado,
                  fechaCreacion: notif?.fecha_creacion,
                  errorMsj: notif?.error_mensaje
               })
            })
            setNotifications(notifs.reverse())
         }
      }

      if (nombreUsuario) {
         consultaAPI()
      }

      relistening(nombreUsuario, setNotifications, setNewNotification)

      window.addEventListener("beforeunload", (ev) => {
         ev.preventDefault()
         return closingRealm()
      })
   }, [nombreUsuario])


   useEffect(() => {
      if (newNotification) {
         setActualizarNotificaciones(true)
         setOpen(true)
      }
   }, [newNotification])


   function handleClose(_, reason) {
      if (reason === 'clickaway') {
         return;
      }
      setOpen(false)
   }

   return (
      <Stack spacing={2} sx={{ width: '100%' }}>
         <Snackbar open={isOpen} autoHideDuration={15000} onClose={handleClose} >
            {newNotification?.errorMsj && newNotification?.errorMsj !== ''
               ?
               <Alert onClose={handleClose} severity='error' sx={{ width: '100%', height: 'auto' }}>
                  <h3>Notificación de pago</h3>
                  <p>ERROR: {newNotification.errorMsj}</p>
               </Alert>
               :
               <Alert onClose={handleClose} severity='info' sx={{ width: '100%', height: 'auto' }}>
                  <h3>Notificación de pago</h3>
                  <p>Pagar a: {newNotification?.pagarA}</p>
                  <p>Monto: {newNotification?.montoTotal}</p>
                  <p>Se ha cambiado a estado: <b> {newNotification?.estado}</b></p>
               </Alert>
            }
         </Snackbar>
      </Stack >
   )
}

export default SnackBarTesoreria
