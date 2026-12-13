'use client';

import { useState, useEffect } from 'react';
import clienteAxios from '../../../config/axios';

export default function useGetRecepcionResponsables() {

  const [data, setData] = useState([]);
  const [isFetching, setIsFetching] = useState(false);
  const [isLoading] = useState(false);
  const [error, setError] = useState(null);

  async function fetchData() {

    try {
      setIsFetching(true);
      let response;

      // search_by
      response = await clienteAxios.post('/recepcion/listado_responsables');
      if (response.status === 200 && response.data.data.length > 0) {
        setData(response.data.data.map((item) => { return { id: item._id, label: item.nombre } }));
      } else {
        setData([]);
      }

      // stop fetching
      setIsFetching(false);

    } catch (e) {
      setIsFetching(false);
      setError(e);
    }
  }

  useEffect(() => {
    fetchData();
  }, []);

  return { data, isFetching, isLoading, error, fetchData };

}


