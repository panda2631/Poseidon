import { useState } from "react";

export default function useSort(setParams) {

  const [ordenarPor, setOrdenarPor] = useState("sort_retraso");
  const [orden, setOrden] = useState("desc");

  const setSorted = (nombre) => {

    const isAsc = ordenarPor === nombre && orden === 'asc';

    setOrden(isAsc ? 'desc' : 'asc');
    setOrdenarPor(nombre);

    // setParams
    setParams((p) => {
      if (nombre === 'sort_despacho') {
        delete p.sort_fecha_aceptacion_din;
        delete p.sort_fecha_pago;
        delete p.sort_eta;
        delete p.sort_retraso;
      }
      else if (nombre === 'sort_fecha_aceptacion_din') {
        delete p.sort_despacho;
        delete p.sort_fecha_pago;
        delete p.sort_eta;
        delete p.sort_retraso;
      }
      else if (nombre === 'sort_fecha_pago') {
        delete p.sort_fecha_aceptacion_din;
        delete p.sort_eta;
        delete p.sort_despacho;
        delete p.sort_retraso;
      }
      else if (nombre === 'sort_eta') {
        delete p.sort_fecha_pago;
        delete p.sort_fecha_aceptacion_din;
        delete p.sort_despacho;
        delete p.sort_retraso;
      }
      else if (nombre === 'sort_eta') {
        delete p.sort_fecha_pago;
        delete p.sort_fecha_aceptacion_din;
        delete p.sort_despacho;
        delete p.sort_retraso;
      }
      else if (nombre === 'sort_retraso') {
        delete p.sort_fecha_pago;
        delete p.sort_fecha_aceptacion_din;
        delete p.sort_despacho;
        delete p.sort_eta;
      }
      return ({ ...p, [nombre]: isAsc ? -1 : 1 })
    });
  }

  return { setSorted, ordenarPor, orden }
}
