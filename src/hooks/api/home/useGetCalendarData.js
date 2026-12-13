'use client';

import { useState, useEffect, useCallback } from 'react';
import clienteAxiosCloud from '@/config/axiosCloud';
import { formateoParaFechaStartCalendarioNew } from '@/components/GenericActions';
import { getUsuarioLogeado } from '@/utils/getUsuarioLogeado';

export default function useGetCalendarData() {
  const [calendarData, setCalendarData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const user = getUsuarioLogeado();
      const params = { id_usuario: user?._id };
      const response = await clienteAxiosCloud.post('/calendario/calendario', params);
      const rows = response?.data?.data || [];
      const formatedData = rows.map((nave) => ({
        title: nave.title,
        manifiesto: nave.manifiesto,
        nombre_aduana: nave.nombre_aduana,
        nombre_nave: nave.nombre_nave,
        start: formateoParaFechaStartCalendarioNew(
          nave.fecha_arribo_efectivo
            ? nave.fecha_arribo_efectivo
            : nave.fecha_eta_modificada
              ? nave.fecha_eta_modificada
              : nave.fecha_estimada_arribo_puerto
                ? nave.fecha_estimada_arribo_puerto
                : nave.fecha_estimada_arribo_aduana
        ),
        color: nave.color,
        info_despacho: nave.cantidad_despachos,
        info_din_aprobada: nave.din_aceptado,
        info_din_retirado: nave.din_retirado,
        info_din_pendiente: nave.din_pendiente,
        fecha_estimada_arribo_aduana: nave.fecha_estimada_arribo_aduana,
        fecha_estimada_arribo_puerto: nave.fecha_estimada_arribo_puerto,
        fecha_eta_modificada: nave.fecha_eta_modificada,
        fecha_arribo_efectivo: nave.fecha_arribo_efectivo,
        gira: nave.gira,
        sitio: nave.sitio,
        nombre_sitio: nave.nombre_sitio
      }));
      setCalendarData(formatedData);
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { calendarData, loading, error, fetchData };
}
