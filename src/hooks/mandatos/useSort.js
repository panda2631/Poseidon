import { useState } from 'react';

export default function useSort(setParams) {

  const [ordenarPor, setOrdenarPor] = useState("sort_fecha_subida");
  const [orden, setOrden] = useState("desc");

  const setSorted = (nombre) => {

    const isAsc = ordenarPor === nombre && orden === 'asc';

    setOrden(isAsc ? 'desc' : 'asc');
    setOrdenarPor(nombre);

    // setParams
    setParams((p) => {
      if (nombre === 'sort_fecha_subida') {
        delete p.sort_cliente;
        delete p.sort_fecha_expiracion;
      }
      else if (nombre === 'sort_cliente') {
        delete p.sort_fecha_subida;
        delete p.sort_fecha_expiracion;
      }
      else if (nombre === 'sort_fecha_expiracion') {
        delete p.sort_fecha_subida;
        delete p.sort_cliente;
      }

      return ({ ...p, [nombre]: isAsc ? -1 : 1 })
    });
  }

  return { setSorted, ordenarPor, orden }
}
