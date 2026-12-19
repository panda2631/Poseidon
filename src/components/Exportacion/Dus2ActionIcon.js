"use client";


import tenant from '@/tenants';
import { IconButton } from '@mui/material';
import { useState } from 'react';
import clienteAxios from '@/config/axios';
import LightTooltip from '@/components/Tooltip/LightTooltip';
import Swal from 'sweetalert2';
import { Dus2Icon } from '../ActionIcon/Dus2Icon';


export const Dus2ActionIcon = ({ despacho, disableClick = false, fetchData }) => {

  const [dus2Document, setDus2Document] = useState(despacho?.dus_sigad_tipo2?.url ?? undefined);

  // get DIN
  async function getDocumentDus2() {

    let numAcepta;
    const numeroDespacho = despacho?.numero_despacho;

    // valida si folio es indefinido
    if (despacho?.num_acepta && despacho?.num_acepta !== '') {
      numAcepta = despacho?.num_acepta.slice(0, despacho.num_acepta.length - 2);
    }

    try {
      Swal.fire({
        html: '<h2 style="color:#0f766e">Espere, estamos guardando el documento</h2><br/>',
        showCloseButton: true,
        showCancelButton: false,
        showConfirmButton: false,
        timer: 2000,
        timerProgressBar: true
      });
      // set documento
      const payload = {
        numero_despacho: numeroDespacho,
        folio: numAcepta
      }
      const response = await clienteAxios.post('/despachos/doc_din_unitario', payload);
      if (response.status === 200) {
        // update State document Din
        actualizarDocumentoDus2(numeroDespacho);
      } else {
        Swal.fire({
          icon: 'info',
          title: 'Documento no encontrado',
          text: 'El documento DUS aÃºn no estÃ¡ disponible.',
        })
      }
    } catch (error) {
      Swal.fire({
        icon: 'info',
        title: 'Documento no encontrado',
        text: 'El documento DUS 2 aÃºn no estÃ¡ disponible.',
      })
    }
  }

  // actualizar documento DIN
  async function actualizarDocumentoDus2(numero_despacho) {
    //Buscamos la URL del documento Pagado sin que recargen la pÃ¡gina.
    const payload = {
      numero_despacho: numero_despacho.toString(),
      sort_fecha_aceptacion: -1, //Obligatorio
      limit: 50, //Obligatorio
      skip: 0 //Obligatorio
    }
    const response = await clienteAxios.post('/despachos/tesoreria/60886bc4eacf06000a601be2/search_by', payload);
    if (response.status === 200) {
      //Data responde con un array pero 1 sÃ³lo registro.
      //codigo ya no disponible 02112022
      //setDinDocument(response.data[0]?.documento_Din?.url);
      setDus2Document(response.data[0]?.dus_sigad_tipo2?.url);
      Swal.fire({
        icon: 'success',
        title: 'Documento guardado',
        text: 'El documento DUS 2 ya estÃ¡ disponible.',
      })
      fetchData && fetchData()
      //codigo ya no disponible 02112022
      //handleShowDocumentoDin(response.data[0]?.documento_Din?.url);
      // handleShowDocumentoDin(response.data[0]?.data[0]?.documento_Din?.url);
    } else {
      Swal.fire({
        icon: 'error',
        title: 'Â¡OcurriÃ³ un problema!',
        text: 'Se encontrÃ³ un problema al obtener documento DUS. Intentelo nuevamente',
      })
    }
  }

  // show documento DIN
  const handleShowDocumentoDus2 = (dinDocumentUrl) => {

    if (dinDocumentUrl) {
      // Revisa la respuesta consultada en el momento
      const name_url = dinDocumentUrl.split('/o/').pop().split('?').shift();
      const vizualizar_url = `${tenant.storage.documentsBaseUrl}/${name_url}`;
      window.open(vizualizar_url, '_blank').focus();

    } else if (despacho?.dus_sigad_tipo2?.url) {
      // Revisa si la url viene en la data
      const name_url = despacho?.dus_sigad_tipo2?.url.split('/o/').pop().split('?').shift();
      const vizualizar_url = `${tenant.storage.documentsBaseUrl}/${name_url}`;
      window.open(vizualizar_url, '_blank').focus();

    } else if (dus2Document) {
      const name_url = dus2Document.split('/o/').pop().split('?').shift();
      const vizualizar_url = `${tenant.storage.documentsBaseUrl}/${name_url}`;
      window.open(vizualizar_url, '_blank').focus();

    } else {
      handleModalDus2NoDisponible();
    }

  }

  const handleModalDus2NoDisponible = () => {
    Swal.fire({
      icon: 'info',
      title: 'Documento No Disponible',
      text: 'El documento DUS aÃºn no se encuentra disponible.',
    })
  }

  return (
    <>
      {
        dus2Document ?
          <LightTooltip title="DUS 2 Disponible / Clic para Ver" placement="top">
            <IconButton size='small' onClick={() => disableClick ? null : handleShowDocumentoDus2()}>
              <Dus2Icon color={'#00AB55'} />
            </IconButton>
          </LightTooltip>
          :
          <>
            {
              despacho?.dus_sigad_tipo2 ?
                <LightTooltip title="DUS 2 Aceptado / Clic para guardar" placement="top">
                  <IconButton size='small' onClick={() => disableClick ? null : handleModalDus2NoDisponible()}>
                    <Dus2Icon color={'#FFC107'} />
                  </IconButton>
                </LightTooltip>
                :
                <LightTooltip title="DUS 2 Pendiente" placement="top">
                  <IconButton size='small' onClick={() => disableClick ? null : handleModalDus2NoDisponible()}>
                    <Dus2Icon />
                  </IconButton>
                </LightTooltip>
            }
          </>
      }
    </>
  )
}




