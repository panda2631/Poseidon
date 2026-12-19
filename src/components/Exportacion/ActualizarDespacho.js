"use client";

import { IconButton } from '@mui/material'
import LightTooltipComponent from '../Tooltip/LightTooltip';
import UpdateIcon from '@mui/icons-material/Update';
import Swal from 'sweetalert2';
import clienteAxios from '@/config/axios';


export const ActualizarDespacho = ({ despacho, fetchData, disableClick = false, modulo }) => {

   const update = async () => {
      let solicitud = {
         numero_despacho: despacho.numero_despacho
      }
      try {
         const response = await clienteAxios.put('recepcion/update_pistoleo', solicitud);
         fetchData(despacho)
      } catch (error) {
         Swal.fire({
            icon: 'error',
            title: 'Ocurrio un error',
            text: 'Lo sentimos, no hemos podido actualizar la solicitud en estos momentos. Intente mÃ¡s tarde.',
         });
      }
   }

   return (
      <LightTooltipComponent
         title="Actualizar despacho exportacion"
         placement={'top'}
         children={
            <IconButton size='small' onClick={() => disableClick ? null : (modulo ? update() : fetchData())}>
               <UpdateIcon />
            </IconButton>
         }
      />
   )
}


