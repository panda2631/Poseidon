"use client";
'use client';

import { useState, useEffect } from 'react';
import clienteAxios from '../../../config/axios';
import clienteAxiosCloud from '../../../config/axiosCloud';

export default function useGetRecepcionData(params, setImpresos, setPendientes, setTotal) {

  const [data, setData] = useState(undefined);
  const [isFetching, setIsFetching] = useState(false);
  const [isLoading] = useState(false);
  const [error, setError] = useState(null);

  async function fetchData() {

    try {
      setIsFetching(true);
      let response;
      let url = '/carpeta_digital/search_by/v2';
            let useCloud = true;
      let parameters = {...params}
      if(!params.estado){
        url = '/despachos/ejecutivo/search_by';
                useCloud = true;
        parameters = {...params, estado: undefined, update: false}
      } 

      // search_by
      response = await clienteAxios.post(url, parameters);
      if (response.status === 200) {
        setData(response.data);
        response.data.Aprobado && setImpresos(response.data.Aprobado)
        response.data.Pendiente && setPendientes(response.data.Pendiente)
        response.data.cantidad_despachos && setTotal(response.data.cantidad_despachos)
      } else {
        setData({
          data: [],
        });
      }

      // stop fetching
      setIsFetching(false);

    } catch (e) {
      setIsFetching(false);
      setError(e);
    }
  }

  useEffect(() => {
    fetchData(params);
  }, [params]);

  return { data, isFetching, isLoading, error, fetchData };

}




