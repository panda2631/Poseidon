'use client';

import { useState } from 'react';
import clienteAxiosCloud from '@/config/axiosCloud';
import Swal from 'sweetalert2';

export default function useUpdateClientState(fn) {
  const [updateLoading, setUpdateLoading] = useState(false);
  const [updateError, setUpdateError] = useState(null);

  async function postData(data) {
    try {
      setUpdateLoading(true);
      const response = await clienteAxiosCloud.put('/beneficiario', data);

      if ([200, 201].includes(response.status)) {
        if (fn) await fn();
        Swal.fire({
          icon: 'success',
          title: 'Enhorabuena!',
          text: 'Se actualizó el cliente con éxito!',
          showConfirmButton: true,
          timer: 3000
        });
      }

      setUpdateLoading(false);
    } catch (err) {
      setUpdateError(err);
      setUpdateLoading(false);
      Swal.fire({
        icon: 'error',
        title: 'Oops...',
        text: `Ocurrió un error... ${err}`,
        showConfirmButton: true,
        timer: 3000
      });
    }
  }

  return {
    updateStatus: (val) => postData(val),
    updateLoading,
    updateError
  };
}
