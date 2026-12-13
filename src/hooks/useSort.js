import { useState } from "react";

export default function useSort(setParams) {

  const [ordenarPor, setOrdenarPor] = useState("sort_eta");
  const [orden, setOrden] = useState("desc");

  const setSorted = (nombre) => {

    const isAsc = ordenarPor === nombre && orden === 'asc';

    setOrden(isAsc ? 'desc' : 'asc');
    setOrdenarPor(nombre);

    // setParams
    setParams((p) => {
      if (nombre === 'sort_despacho') {
        delete p.sort_cliente;
        delete p.sort_aduana;
        delete p.sort_eta;
      }
      else if (nombre === 'sort_cliente') {
        delete p.sort_despacho;
        delete p.sort_aduana;
        delete p.sort_eta;
      }
      else if (nombre === 'sort_aduana') {
        delete p.sort_cliente;
        delete p.sort_eta;
        delete p.sort_despacho;
      }
      else if (nombre === 'sort_eta') {
        delete p.sort_cliente;
        delete p.sort_aduana;
        delete p.sort_despacho;
      }
      return ({ ...p, [nombre]: isAsc ? -1 : 1 })
    });
  }

  return { setSorted, ordenarPor, orden }
}
