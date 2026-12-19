import React from 'react';
import { IconButton } from '@mui/material';
// Cambiamos a un icono existente de Material UI
import PostAddIcon from '@mui/icons-material/PostAdd';
import { LightTooltip } from '../../views/MiGestionViewV2/ModificarDespacho/modificarDespacho';
import Swal from 'sweetalert2';
import clienteAxios, { cloudEndpoint } from '@/config/axios';
import tenant from '@/tenants';

export default function IngresarEgresoManual({ dataSolicitud, cargarSolicitudes, eliminarSolicitudListado }) {

  // Datos del usuario desde el Storage
  const userLogged = JSON.parse(localStorage.getItem('UserLogged')) || {};
  const nombreApellidoUserLogged = `${userLogged.nombres || ''} ${userLogged.apellidos || ''}`.trim();

  // 1. Confirmación inicial
  const confirmarIngresoManual = () => {
    Swal.fire({
      icon: 'warning',
      title: 'Ingreso manual de egreso',
      text: '¿Desea ingresar un número de egreso manualmente?',
      showConfirmButton: true,
      confirmButtonText: 'Sí, ingresar',
      confirmButtonColor: '#00AB55',
      showCancelButton: true,
      cancelButtonText: 'Cancelar',
    }).then((res) => {
      if (res.isConfirmed) {
        abrirModalEgresoManual();
      }
    });
  };

  // 2. Modal con input para capturar el número de egreso
  const abrirModalEgresoManual = () => {
    Swal.fire({
      title: 'Ingrese el número de egreso',
      input: 'text',
      inputPlaceholder: 'Ej: 123456',
      showCancelButton: true,
      confirmButtonText: 'Enviar',
      confirmButtonColor: '#2CBA73',
      cancelButtonText: 'Cancelar',
      inputValidator: (value) => {
        if (!value || !value.trim()) {
          return 'Debe ingresar un número de egreso válido';
        }
      }
    }).then((res) => {
      if (res.isConfirmed && res.value) {
        enviarEgresoManual(res.value.trim());
      }
    });
  };

  // 3. Envío de datos a la API mediante Axios
  const enviarEgresoManual = async (numEgreso) => {
    Swal.showLoading();

    try {
      const response = await clienteAxios.post(cloudEndpoint('/pagos/v2/actualizar_egreso_manual'), {
        pagoId: dataSolicitud._id,
        numeroEgreso: numEgreso,
        usuario: nombreApellidoUserLogged
      });

      if (response.status === 200 || response.status === 201) {
        Swal.fire('¡Éxito!', 'El número de egreso se guardó correctamente.', 'success');

        if (typeof eliminarSolicitudListado === 'function') {
          eliminarSolicitudListado(dataSolicitud._id);
        }

        if (typeof cargarSolicitudes === 'function') {
          cargarSolicitudes(false);
        }
      } else {
        Swal.fire('Error', 'Ocurrió un error inesperado al procesar el egreso.', 'error');
      }
    } catch (error) {
      const mensaje = error.response?.data?.mensaje || error.message || 'No se pudo enviar el egreso.';
      Swal.fire('Error', mensaje, 'error');
    }
  };

  return (
    <LightTooltip title="Ingresar número de egreso manualmente">
      <IconButton
        onClick={confirmarIngresoManual}
        style={{
          transition: 'color 0.3s ease-out'
        }}
      >
        <PostAddIcon fontSize="small" />
      </IconButton>
    </LightTooltip>
  );
}