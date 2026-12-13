import { useState } from "react";

export default function useFilter(setParams, setParamsFilter, fechaInicial, setFechaInicial, fechaCierre, setFechaCierre) {
  const [numeroDespacho, setNumeroDespacho] = useState(undefined);

  function handleChangeBuscar({ target: { name, value } }) {
    if (value.length < 1) {
      setParams((params) => ({
        ...params,
        limit: 50,
        skip: 0,
        numero_despacho: undefined,
      }));
    }
    setNumeroDespacho(value.trim());
  }

  function buscarDespacho() {
    setParams((params) => ({
      ...params,
      limit: 1,
      skip: 0,
      numero_despacho: numeroDespacho?.length >= 5 ? numeroDespacho : undefined,
      fecha_inicial: fechaInicial || undefined,
      fecha_cierre: fechaCierre || undefined,
    }));
  }

  function buscarDespachoRecepcion() {
    setParams((params) => ({
      ...params,
      skip: 0,
      fecha_inicial: fechaInicial || undefined,
      fecha_cierre: fechaCierre || undefined,
      numero_despacho: numeroDespacho?.length >= 5 ? numeroDespacho : undefined,
    }));
  }

  function pressEnter({ keyCode }) {
    if (keyCode === 13) buscarDespacho();
  }

  function handleChangeFiltro(name, value) {
    if (name === 'nombre_cliente' || name === 'urgencia') {
      setParamsFilter((oldParamsFilter) => ({
        ...oldParamsFilter,
        [name]: value
      }));
      return;
    }

    if (value === null) {
      setParamsFilter((oldParamsFilter) => {
        const copy = { ...oldParamsFilter };
        delete copy[name];
        return copy;
      });
      return;
    }

    if (name !== '' && value !== '') {
      setParamsFilter((oldParamsFilter) => ({
        ...oldParamsFilter,
        [name]: [value],
      }));
      return;
    }
  }

  return { handleChangeBuscar, buscarDespacho, numeroDespacho, buscarDespachoRecepcion, pressEnter, handleChangeFiltro };
}
