"use client";
'use client';

import { useState } from 'react';
import clienteAxios from '@/config/axios';
import clienteAxiosCloud from '@/config/axiosCloud';

export const useGetOnlyOneDataExpo = (despacho) => {

   const [data, setData] = useState(undefined);
   const [isFetching, setIsFetching] = useState(false);
   const [error, setError] = useState(null);
   const [params] = useState({
      calendario: false,
      considerar: [],
      nave: [],
      aduana: [],
      limit: 1,
      numero_despacho: despacho?.numero_despacho,
      skip: 0,
      sort_fecha_recepcion: -1,
   })
   const [despachoDetail] = useState({ numero_despacho: despacho?.numero_despacho })

   const fetchData = async () => {

      try {
         setIsFetching(true);
         let responseDetail;
         let response;
         // detail
         try{
            responseDetail = await clienteAxiosCloud.post('/despachos_export/search_detail', despachoDetail);
            setData(responseDetail.data);
         } catch (e) {
            setError(e);
            setData({
               cantidad_despachos: 0,
               data: [],
            });
         }
         // search_by
         response = await clienteAxiosCloud.post('/despachos_export/search_by', params);
         if (response?.status === 200 && response?.data.length > 0) {
            setData(response.data);
         } else {
            setData({
               cantidad_despachos: 0,
               data: [],
            });
         }
         // stop fetching
         setIsFetching(false);

      } catch (e) {
         setError(e);
      }
   }

   return { data, fetchData, isFetching, error };
}


