import { IconButton } from '@mui/material';
import HistoryIcon from '@mui/icons-material/History';
import { LightTooltip } from '../../views/MiGestionViewV2/ModificarDespacho/modificarDespacho';
import { useState } from 'react';
import Swal from 'sweetalert2';
import clienteAxios from '../../config/axios';


export default function RevertirEstadoSolicitud({ dataSolicitud, cargarSolicitudes }) {
  const [show, setShow] = useState(false);

  const userLogged = JSON.parse(localStorage.getItem('UserLogged'))
  const nombreApellidoUserLogged = `${userLogged.nombres} ${userLogged.apellidos}`

  function closeModal(event, reason) {
    // Evitamos que cierre el modal si hace click fuera de él
    if (reason === 'backdropClick') {
    } else {
      Swal.fire({
        icon: 'warning',
        title: 'Revertir estado de pago',
        text: '¿Desea continuar?',
        showConfirmButton: true,
        confirmButtonText: 'Continuar',
        confirmButtonColor: '#00AB55',
        showDenyButton: true,
        denyButtonText: 'Cancelar',
        showLoaderOnConfirm: true,
      }).then(res => {
        if (res.isConfirmed) {
          updatePayment()
        }
        ;
      });
    }
    ;
  };

  async function updatePayment() {
    try {
      const response = await clienteAxios.put('pagos', {
        _id: dataSolicitud._id,
        usuario: nombreApellidoUserLogged,
        estado: 'Pendiente'
      });
      if (response.data.status === (200 || 201)) {
        Swal.fire('Pago Revertido!', '', 'success')
        cargarSolicitudes(false);
      } else {
        Swal.fire('Ocurrio un error!', 'intentalo en unos minutos', 'error')
      }
    } catch (err) {
      Swal.fire('Ocurrio un error!', 'intentalo en unos minutos', 'error')
    }
  }

  return (
    <>
      <LightTooltip title='Habilitar pago nuevamente.'>
        <IconButton
          onClick={() => closeModal()}
          sx={{
            "& :hover": {
              transition: 'ease-out 0.3s',
              color: '#00AB55'
            }
          }}
        >
          <HistoryIcon fontSize='small' />
        </IconButton>
      </LightTooltip>
    </>
  )
}
