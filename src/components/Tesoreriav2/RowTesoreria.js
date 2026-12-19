import { useEffect, useState } from 'react';
import { Chip, TableCell, TableRow, Typography } from '@mui/material';
import { makeStyles } from '@/utils/makeStylesCompat';
import Swal from 'sweetalert2';
//Componentes y utilidades
import clienteAxios, { cloudEndpoint, storageDocumentUrl } from '@/config/axios';
import tenant from '@/tenants';
import ModalDocumento from './ModalDocumento';
import { LightTooltip } from '@/views/MiGestionViewV2/ModificarDespacho/modificarDespacho';
import { formateoFecha } from '@/utils/formateoFecha';

//Iconos e imÃ¡genes
import iconTgrBot from '@/icons/Tesoreria/icon-tgr-bot.svg';
import iconDin from '@/icons/Tesoreria/din_document.svg';
import iconDinBot from '@/icons/Tesoreria/icon-din-bot.svg';

let sx = { fontSize: { xs: 11, lg: 12 } }

const correctChip = { backgroundColor: "rgba(0, 171, 85, 0.2)", color: "#00AB55", width: "95px", fontSize: "11px" };
const noStatusChip = { backgroundColor: "rgba(33, 43, 54, 0,2)", color: "#637381", width: "95px", fontSize: "11px" };

const RowTesoreria = ({ despacho, setIsFetching }) => {

  const documentoTGR = despacho?.documento_tgr?.url;
  const documentoDIN_SIGAD = despacho?.din_sigad?.url;
  console.log(documentoDIN_SIGAD)
  const classes = useStyles();
  const [pagado, setPagado] = useState();
  const [documento, setDocumento] = useState(false);
  const [documentoDin, setDocumentoDin] = useState(false);
  const [urlTgr, setUrlTgr] = useState(documentoTGR);
  const [urlDin, setUrlDin] = useState(documentoDIN_SIGAD);
  const [fechaPago, setFechaPago] = useState(undefined);
  const isCaja = despacho?.documento_tgr?.caja;

  async function redirigirDin() {
    const numeroDespacho = despacho.numero_despacho;
    const numeroFolio = despacho.folio_din.slice(0, despacho.folio_din.length - 2);
    try {
      Swal.fire({
        html:
          `<img src="${tenant.assets.botImage}" height="200" style="margin-left: 24%"/>` +
          "<h1 style='color: #00AB55'>Cargando Documento</h1>" +
          "<br/>",
        showCloseButton: true,
        showCancelButton: false,
        showConfirmButton: false,
        timer: 2000,
        timerProgressBar: true
      })
      const obj = {
        numero_despacho: numeroDespacho,
        folio: numeroFolio
      }
      const response = await clienteAxios.post(`${tenant.endpoints.dinsigadBaseUrl}/doc_din_unitario`, obj);
      if (response.status === 200) {
        setDocumentoDin(true);
        actualizarDocumento(numeroDespacho);
      }
    } catch (error) {
      Swal.fire({
        icon: 'info',
        title: 'Documento no encontrado',
        text: 'El documento DIN aÃºn no estÃ¡ disponible.',
      })
    }
  }

  async function actualizarDocumento(numero_despacho) {
    setIsFetching(true);
    //Buscamos la URL del documento Pagado sin que recargen la pÃ¡gina.
    const filtro = {
      numero_despacho: numero_despacho.toString(),
      sort_fecha_aceptacion: -1, //Obligatorio
      limit: 50, //Obligatorio
      skip: 0 //Obligatorio
    }
    const response = await clienteAxios.post(cloudEndpoint('/despachos/tesoreria/search_by'), filtro);
    if (response.status === 200) {
      //Data responde con un array pero 1 sÃ³lo registro.
      //codigo ya no disponible 02112022
      // setUrlTgr(response.data[0]?.documento_tgr?.url);
      // setUrlDin(response.data[0]?.documento_Din?.url);
      // setFechaPago(response.data[0]?.fecha_pago);
      setUrlTgr(response.data?.data[0]?.documento_tgr?.url);
      setUrlDin(response.data?.data[0]?.din_sigad?.url);
      setFechaPago(response.data?.data[0]?.fecha_pago);
    }
    setIsFetching(false)
  }

  async function redirigirTgr() {
    const numero_despacho = despacho.numero_despacho;
    const folio = despacho.folio_din;
    const rut = despacho.rutCliente && despacho.rutCliente.slice(0, -1);
    try {
      Swal.fire({
        html:
          `<img src="${tenant.assets.botImage}" height="200" style="margin-left: 24%"/>` +
          "<h1 style='color: #00AB55'>Cargando Documento</h1>" +
          "<br/>",
        showCloseButton: true,
        showCancelButton: false,
        showConfirmButton: false,
        timer: 2000,
        timerProgressBar: true
      })
      const obj = {
        numero_despacho: numero_despacho,
        folio: folio,
        rut: rut
      }
      const response = await clienteAxios.post(`${tenant.endpoints.dinsigadBaseUrl}/doc_tgr_unitario`, obj);
      if (response.data.status === 404) {
        Swal.fire({
          icon: 'info',
          title: 'Documento no pagado',
          text: 'El documento TGR aÃºn no se encuentra disponible.',
        })
      } else if (response.status === 200) {
        setPagado('Pagado');
        setDocumento(true);
        //Funcion que actualizarÃ¡ la visualizacion del Documento TGR.
        actualizarDocumento(numero_despacho);
      }
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Error inesperado',
        text: error
      })
    }
  }

  const handleShowDocumentoDin = () => {
    if (urlDin) {//Para documentos que fueron consultados en el momento
      const name_url = urlDin.split('/o/').pop().split('?').shift();
      const vizualizar_url = storageDocumentUrl(decodeURIComponent(name_url));
      window.open(vizualizar_url, '_blank').focus();
    } 
  }

  useEffect(() => {
    if (despacho) {
      const estadoPago = despacho.estado_pago_derecho ? despacho.estado_pago_derecho : 'Pendiente';
      const existeDocumento = despacho.documento_tgr?.url//despacho.documentos && despacho.documentos.find(element => element.titulo === 'Comprobante de Pago TGR');
      const dinDocument = despacho.din_sigad?.url;
      setPagado(estadoPago);
      setDocumento(existeDocumento);
      setDocumentoDin(dinDocument);
      setFechaPago(despacho.fecha_pago);
    }
  }, [despacho]);

  return (
    <>

    <TableRow
      className="no-print"
      hover
      sx={{ align: "left", cursor: "pointer", borderBottom: "1px solid #f4f6f8" }}
    >
      <TableCell sx={{ fontWeight: "bold", ...sx }}>
        {despacho.numero_despacho}
        <Typography sx={{ fontSize: { xs: "11px", lg: "12px" } }}>
          {despacho.referencia}
        </Typography>
      </TableCell>

      <TableCell sx={{ width: { xs: "120px", lg: "auto" }, ...sx }}>
        {despacho?.tipo_operacion}
      </TableCell>

      <TableCell sx={{ width: { xs: "120px", lg: "auto" }, ...sx }}>
        {despacho?.nombreCliente}
      </TableCell>

      <TableCell sx={{ width: { xs: "120px", lg: "auto" }, ...sx }}>
        {despacho?.AduanaNombre}
      </TableCell>

      <TableCell sx={{ width: { xs: "120px", lg: "auto" }, ...sx }}>
        {formateoFecha(despacho.fecha_aceptacion_din)}
      </TableCell>

      <TableCell sx={{ width: { xs: "120px", lg: "auto" }, ...sx }}>
        {formateoFecha(fechaPago)}
      </TableCell>

      <TableCell sx={{ width: { xs: "120px", lg: "auto" }, ...sx }}>
        <Chip
          sx={pagado === "Pagado" ? correctChip : noStatusChip}
          style={{ marginBottom: "5px" }}
          label={pagado}
        />
      </TableCell>

      <TableCell sx={{ width: { xs: "120px", lg: "auto" }, ...sx }}>
        <ModalDocumento isCaja={despacho.documento_tgr?.caja} urlDocumento={urlTgr} />
        <Revision
          name={urlDin ? 'Documento DIN' : 'Sin Documento'}
          isActive={urlDin ? true : false}
          icon={iconDin}
          claseInactiva={!urlDin && classes.inactiveSvg}
          onClick={handleShowDocumentoDin}
        />
      </TableCell>

      <TableCell sx={{ width: { xs: "120px", lg: "auto" }, ...sx }}>
        <Revision
          name={!documento && "Obtener documento TGR"}
          icon={iconTgrBot}
          onClick={redirigirTgr}
        />
        <Revision
          name={!documentoDin && "Obtener DIN"}
          icon={iconDinBot}
          onClick={redirigirDin}
        />
      </TableCell>
    </TableRow>
    </>
  );
}

const Revision = ({ name, isActive, icon, claseInactiva, onClick }) => {
  return (
    <LightTooltip title={name} placement="top">
      <img
        src={icon}
        className={!isActive && claseInactiva}
        alt={name}
        width="26px"
        height="26px"
        style={{ display: 'inline', marginRight: 6 }}
        onClick={onClick}
      />
    </LightTooltip>
  )
}

const useStyles = makeStyles((theme) => ({
  inactiveSvg: {
    filter: "invert(46%) sepia(34%) saturate(224%) hue-rotate(166deg) brightness(89%) contrast(88%)",
    opacity: "0.4"
  }
}));

export default RowTesoreria;


