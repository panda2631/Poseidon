import { useState } from 'react';
import clienteAxios from '../../../config/axios';
import Swal from 'sweetalert2';

export default function useChangePaymentState(fn) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function postData(data) {
    try {
      setLoading(true)
      const response = await clienteAxios.put('/pagos', data);
      if (response.status === (200 || 201)) {
        if (data.habilitado) {
          await Swal.fire({
            icon: 'success',
            title: 'Se ha habilitado esta solicitud de pago',
          })
        } else {
          await Swal.fire({
            icon: 'success',
            title: 'Se ha anulado esta solicitud de pago',
          })
        }
        fn()
      }
      setLoading(false)

    } catch (err) {
      setError(err)
      setLoading(false)
    }
  }

  return { post: (externalData) => postData(externalData), loading, error };
}
