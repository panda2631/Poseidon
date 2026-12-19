'use client';

import { useState } from 'react';
import clienteAxiosCloud from '@/config/axiosCloud';
import Swal from 'sweetalert2';

export default function useCreateClientOnlySigad(fn) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function postData(data) {
    try {
      setLoading(true);
      const response = await clienteAxiosCloud.post(
        '/beneficiario/crear_beneficiario_cheque',
        data
      );

      if (response.status === 200) {
        if (fn) await fn();
        Swal.fire({
          icon: 'success',
          title: 'Enhorabuena!',
          text: 'Se registró el cliente con éxito!',
          showConfirmButton: true,
          timer: 3000
        });
      }

      setLoading(false);
    } catch (err) {
      setError(err);
      setLoading(false);
      Swal.fire({
        icon: 'error',
        title: 'Oops...',
        text: `Ocurrió un error... ${err}`,
        showConfirmButton: true,
        timer: 3000
      });
    }
  }

  return { loading, post: (data) => postData(data), error };
}
