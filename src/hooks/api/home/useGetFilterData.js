import { useEffect, useState } from "react";
import { timedSwal } from "@/helpers/swalHelpers";
import clienteAxios from "../../../config/axios";


export default function useGetFilterData(idUsuarioLogeado) {

  const [operaciones, setOperaciones] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [clientesAsociados, setClientesAsociados] = useState([]);
  const [aduanas, setAduanas] = useState([]);
  const [naves, setNaves] = useState([]);
  const [manifiestos, setManifiestos] = useState([])
  const [ejecutivos, setEjecutivos] = useState([]);
  const [pedidores, setPedidores] = useState([])
  let considerar = ["En proceso", "Retirado", "Anulados", "Sin ETA"];
  let urgencia = ["Con Tiempo", "Poco Tiempo", "Urgente", "Llegado"];
  let pago = ["Pagado", "No pagado"];
  let din = ["Aprobada", "Pendiente"];

  // tipo operacion
  const getTipoOperaciones = async () => {
    try {
      let response = await clienteAxios.get('/despachos/tipo_operacion');
      setOperaciones(response?.data)
    } catch (e) {
      timedSwal('error', 'Obtener tipo de operaciones', e)
    }
  }

  // clientes
  const getClientes = async () => {
    try {
      let response;
      response = await clienteAxios.get('/clientes');
      setClientes(response?.data?.clientes);
    } catch (e) {
      timedSwal('error', 'Obtener clientes', e)
    }
  }

  //clientes asociados
  const getClientesAsociados = async () => {
    try {
      let objetoEnviar = {
        "id_usuario": idUsuarioLogeado
      };
      let response;
      response = await clienteAxios.post('/clientes/get_clientes', objetoEnviar);
      setClientesAsociados(response?.data?.clientes);
    } catch (e) {
      timedSwal('error', 'Obtener clientes', e)
    }
  }

  // aduanas
  const getAduanas = async () => {
    try {
      let response;
      response = await clienteAxios.get('/aduanas');
      setAduanas(response?.data);
    } catch (e) {
      timedSwal('error', 'Obtener Aduanas', e)
    }
  }

  // naves
  const getNaves = async () => {
    try {
      let response;
      response = await clienteAxios.get('/naves');
      setNaves(response?.data?.naves);
    } catch (e) {
      timedSwal('error', 'Obtener Naves', e)
    }
  }

  // manifiesto
  const getManifiestoByNave = async (nave) => {

    const response = await clienteAxios.get(`/manifiestos${`?nave=${String(nave)}`}`)
    if (response.status === 200 && nave?.length > 0) {
      setManifiestos(response?.data?.naves);
      return;
    }
    setManifiestos([]);
  }

  // ejecutivos
  const getEjecutivos = async () => {
    try {
      let response;
      response = await clienteAxios.get('/despachos/ejecutivo/filter');
      setEjecutivos(response?.data?.ejecutivoNombre);
    } catch (e) {
      timedSwal('error', 'Obtener Ejecutivos', e)
    }
  }

  // pedidores
  const getPedidores = async () => {
    try {
      let response;
      response = await clienteAxios.get('/despachos/pedidor/filter');
      setPedidores(response?.data?.pedidorNombre);
    } catch (e) {
      timedSwal('error', 'Obtener Pedidores', e)
    }
  }

  useEffect(() => {
    getTipoOperaciones();
    getClientes();
    getClientesAsociados();
    getAduanas();
    getNaves();
    getEjecutivos();
    getPedidores();
  }, []);

  useEffect(() => {
    getManifiestoByNave();
  }, [])



  return { operaciones, clientes, clientesAsociados, aduanas, naves, manifiestos, ejecutivos, pedidores, getManifiestoByNave, considerar, urgencia, pago, din };

}
