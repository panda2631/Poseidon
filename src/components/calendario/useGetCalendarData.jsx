import { useState, useEffect } from 'react';
import clienteAxiosCloud from "@/config/axiosCloud";
import { formateoParaFechaStartCalendario } from "@/components/GenericActions";
import { getUsuarioLogeado } from '@/utils/getUsuarioLogeado';

export default function useGetCalendarData() {
  const [calendarData, setCalendarData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const url = '/calendario/calendario';
  const { _id: idUsuarioLogeado } = getUsuarioLogeado;

  async function fetchData() {
    try {
      setLoading(true);

      const params = { id_usuario: idUsuarioLogeado };
      const response = await clienteAxiosCloud.post(url, params);

      const formattedData = response.data.data.map(nave => {
        const fechaBase =
          nave.fecha_arribo_efectivo ||
          nave.fecha_eta_modificada ||
          nave.fecha_estimada_arribo_puerto ||
          nave.fecha_estimada_arribo_aduana;

        return {
          // 🔹 datos base
          manifiesto: nave.manifiesto,
          nombre_nave: nave.nombre_nave,
          nombre_aduana: nave.nombre_aduana,
          color: nave.color,

          // 🔹 fechas
          start: formateoParaFechaStartCalendario(fechaBase),
          fecha_estimada_arribo_aduana: nave.fecha_estimada_arribo_aduana,
          fecha_estimada_arribo_puerto: nave.fecha_estimada_arribo_puerto,
          fecha_eta_modificada: nave.fecha_eta_modificada,
          fecha_arribo_efectivo: nave.fecha_arribo_efectivo,

          // 🔹 métricas (SIN info_)
          cantidad_despachos: nave.cantidad_despachos,
          din_aceptado: nave.din_aceptado,
          din_retirado: nave.din_retirado,
          din_pendiente: nave.din_pendiente,
        };
      });

      setCalendarData(formattedData);
      setLoading(false);
    } catch (e) {
      setLoading(false);
      setError(e);
    }
  }

  useEffect(() => {
    fetchData();
  }, []);

  return { calendarData, loading, error, fetchData };
}
