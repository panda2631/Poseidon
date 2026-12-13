import { IconButton } from '@mui/material';
import { useState } from 'react';
import clienteAxios from '@/config/axios';
import { LightTooltip } from '@/components/Tooltip/LightTooltip';
import { getUsuarioLogeado } from '@/utils/getUsuarioLogeado';
import { DinIcon } from '@/components/ActionIcon/DinIcon';
import Swal from 'sweetalert2';
import tenant from '@/tenants';

export const DinActionIcon = ({ despacho }) => {

  const [dinDocument, setDinDocument] = useState(undefined);

  // get DIN
  async function getDocumentDin() {

    let numeroFolio;
    const numeroDespacho = despacho?.numero_despacho;

    // valida si folio es indefinido
    if (despacho?.folio_din && despacho?.folio_din !== '') {
      numeroFolio = despacho?.folio_din.slice(0, despacho.folio_din.length - 2);
    }

    try {
      Swal.fire({
        html:
          `<img src="https://systemsweb.net/wp-content/uploads/2021/01/bot.jpg" height="200" style="margin-left: 24%" />` +
          `<h1 style="color: ${tenant.palette.primary.main}">Espere, estamos guardando el documento</h1>` +
          '<br/>',
        showCloseButton: true,
        showCancelButton: false,
        showConfirmButton: false,
        timer: 2000,
        timerProgressBar: true
      });
      // set documento
      const payload = {
        numero_despacho: numeroDespacho,
        folio: numeroFolio
      }
      const response = await clienteAxios.post('/despachos/doc_din_unitario', payload);
      if (response.status === 200) {
        // update State document Din
        actualizarDocumentoDin(numeroDespacho);
      }
    } catch (error) {
      Swal.fire({
        icon: 'info',
        title: 'Documento no encontrado',
        text: 'El documento DIN aÃºn no estÃ¡ disponible.',
      })
    }
  }

  // actualizar documento DIN
  async function actualizarDocumentoDin(numero_despacho) {
    //Buscamos la URL del documento Pagado sin que recargen la pÃ¡gina.
    const payload = {
      numero_despacho: numero_despacho.toString(),
      sort_fecha_aceptacion: -1, //Obligatorio
      limit: 50, //Obligatorio
      skip: 0 //Obligatorio
    }
    const { _id: idUsuarioLogeado } = getUsuarioLogeado;
    const response = await clienteAxios.post('/despachos/tesoreria/60886bc4eacf06000a601be2/search_by', { ...payload, id_usuario: idUsuarioLogeado });
    if (response.status === 200) {
      //Data responde con un array pero 1 sÃ³lo registro.
      setDinDocument(response.data[0]?.documento_Din?.url);
      handleShowDocumentoDin(response.data[0]?.documento_Din?.url);
    }
  }

  // show documento DIN
  const handleShowDocumentoDin = (dinDocumentUrl) => {

    if (dinDocumentUrl) {
      // Revisa la respuesta consultada en el momento
      const name_url = dinDocumentUrl.split('/o/').pop().split('?').shift();
      const vizualizar_url = `${tenant.storage.documentsBaseUrl}/${name_url}`;
      window.open(vizualizar_url, '_blank').focus();

    } else if (despacho?.documento_Din?.url) {
      // Revisa si la url viene en la data
      const name_url = despacho?.documento_Din?.url.split('/o/').pop().split('?').shift();
      const vizualizar_url = `${tenant.storage.documentsBaseUrl}/${name_url}`;
      window.open(vizualizar_url, '_blank').focus();

    } else {
      const name_url = dinDocument.split('/o/').pop().split('?').shift();
      const vizualizar_url = `${tenant.storage.documentsBaseUrl}/${name_url}`;
      window.open(vizualizar_url, '_blank').focus();
    }

  }

  const handleModalDinNoDisponible = () => {
    Swal.fire({
      icon: 'info',
      title: 'Documento No Disponible',
      text: 'El documento DIN aÃºn no se encuentra disponible.',
    })
  }

  return (
    <>
      {
        despacho?.documento_Din?.url ?
          <LightTooltip title="DIN Disponible / Clic para Ver" placement="top">
            <IconButton size='small' onClick={() => handleShowDocumentoDin()}>
              <DinIcon color={tenant.palette.primary.main} />
            </IconButton>
          </LightTooltip>
          :
          <>
            {
              despacho?.din_aceptado === true ?
                <LightTooltip title="DIN Disponible / Clic para Ver" placement="top">
                  <IconButton size='small' onClick={() => getDocumentDin()}>
                    <DinIcon color={tenant.palette.primary.main} />
                  </IconButton>
                </LightTooltip>
                :
                <LightTooltip title="DIN Pendiente" placement="top">
                  <IconButton size='small' onClick={() => handleModalDinNoDisponible()}>
                    <DinIcon />
                  </IconButton>
                </LightTooltip>
            }
          </>
      }
    </>
  )
}



