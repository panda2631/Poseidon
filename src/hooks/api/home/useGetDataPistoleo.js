'use client';

import { useState } from 'react';
import clienteAxios from '../../../config/axios';

export default function useGetDataPistoleo(params) {

  const [dataPistoleo, setDataPistoleo] = useState(undefined);
  const [dataNotas, setDataNotas] = useState(undefined);
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState(null);

  async function fetchDataPistoleo() {

    try {
      setIsFetching(true);
      let response;
      let payload;

      payload = {
        numero_despacho: params.numero_despacho
      }

      // search_by
      response = await clienteAxios.post('/despachos/update_pistoleo ', payload);
      if (response.status === 200) {
        setDataNotas(response.data.notas)
        setDataPistoleo(response.data.pistoleo);
      }

      // stop fetching
      setIsFetching(false);

    } catch (e) {
      setIsFetching(false);
      setError(e);
    }
  }


  return { fetchDataPistoleo, dataPistoleo, dataNotas, isFetching, error };

}


