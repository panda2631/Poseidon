import { useState } from "react";
import clienteAxios from "@/config/axios";
import clienteAxiosCloud from "@/config/axiosCloud";

export const useGetOnlyOneData = (despacho) => {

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
      sort_eta: -1,
   })
   const [despachoDetail] = useState({ numero_despacho: despacho?.numero_despacho })

   const fetchData = async () => {

      try {
         setIsFetching(true);
         let response;
         // detail
         response = await clienteAxios.post('/despachos/search_detail', despachoDetail);
         setData(response.data);

         // search_by
         response = await clienteAxiosCloud.post('/despachos/search_by', params);
         if (response?.status === 200 && response?.data.data.length > 0) {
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
