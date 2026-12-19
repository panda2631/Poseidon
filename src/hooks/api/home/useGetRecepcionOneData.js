"use client";
'use client';

import { useState } from 'react';
import clienteAxios, { cloudEndpoint } from '@/config/axios';

export const useGetRecepcionOneData = (despacho, setImpresos, setPendientes, setTotal) => {

   const [data, setData] = useState(undefined);
   const [isFetching, setIsFetching] = useState(false);
   const [error, setError] = useState(null);
   const [isLoading] = useState(false);
   const [params] = useState({
      calendario: false,
      //limit: 1,
      _id: despacho?._id,
      //skip: 0,
      sort_eta: -1,
   })

   const fetchData = async () => {

      try {
        setIsFetching(true);
        let url = cloudEndpoint('/carpeta_digital/search_by');
        let response;
         // search_by
         response = await clienteAxios.post(url, params);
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

   return { data, fetchData, isFetching, isLoading, error };
}


