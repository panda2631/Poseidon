import { useState } from "react";
import clienteAxios from "@/config/axios";
import { getUsuarioLogeado } from '@/utils/getUsuarioLogeado';
export const useGetOnlyOneDataRetirado = (despacho) => {

  const [data, setData] = useState(undefined);
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState(null);
  const [params] = useState({
    numero_despacho: despacho?.numero_despacho,
  })
  const [despachoDetail] = useState({ numero_despacho: despacho?.numero_despacho })

  const fetchData = async () => {
    const { _id: idUsuarioLogeado } = getUsuarioLogeado;
    try {
      setIsFetching(true);
      let response;
      // detail
      response = await clienteAxios.post('/despachos/search_detail', despachoDetail);
      setData(response.data);

      // search_by
      response = await clienteAxios.post('/despachos/v2/search_by_no_retirados', {...params });
      if (response?.status === 200 && response?.data.data.length > 0) {
        setData(response.data);
      } else if(response.status === 200 && response.data.data.length == 0){
          setData({
            cantidad_despachos: 1,
            data: [
              {
                ...despacho,
                alerta:false,
                retraso: "Retiro OK"
              },
            ],
            status: 200
          });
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
