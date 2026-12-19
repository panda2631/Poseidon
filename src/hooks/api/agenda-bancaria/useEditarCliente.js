'use client';

import { useState } from 'react';
import clienteAxiosCloud from '@/config/axiosCloud';
import Swal from 'sweetalert2';

export default function useEditarCliente(fn) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function putData(data, id) {
    const dataActualizada = {
      _id: id,
      nombre: data.nombre,
      alias: data.alias,
      rut: data.rut,
      banco: data.banco,
      num_cuenta: data.num_cuenta,
      tipo_cuenta: data.tipo_cuenta,
      correo: data.correo,
      comentario: data.comentario,
      status: data.status,
      habilitado: data.habilitado
    };

    try {
      setLoading(true);
      const response = await clienteAxiosCloud.put('/beneficiario', dataActualizada);

      if (response.status === 200) {
        if (fn) await fn();
        Swal.fire({
          icon: 'success',
          title: 'Enhorabuena!',
          text: 'Se actualizó el cliente con éxito!',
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

  return { loading, put: (data, id) => putData(data, id), error };
}
