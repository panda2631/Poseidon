'use client';

import { useState, useEffect } from 'react';
import clienteAxiosCloud from '../../../config/axiosCloud';

export default function useGetMandatosData(params) {

  const [data, setData] = useState(undefined);
  const [isFetching, setIsFetching] = useState(false);
  const [isLoading] = useState(false);
  const [error, setError] = useState(null);

  async function fetchData() {

    try {
      setIsFetching(true);
      let response;

      // search_by
      response = await clienteAxiosCloud.post('/mandatos/search_by', params);
      if (response.status === 200 && response.data.data.length > 0) {
        setData(response.data);
      } else {
        setData({
          cantidad_despachos: 0,
          data: [],
        });
        setError(true);
      }

      // stop fetching
      setIsFetching(false);

    } catch (e) {      
      setData({
        cantidad_despachos: 0,
        data: [],
      });
      setIsFetching(false);
      setError(e);
    }
  }

  useEffect(() => {
    fetchData(params);
  }, [params]);

  return { data, isFetching, isLoading, error, fetchData };

}


