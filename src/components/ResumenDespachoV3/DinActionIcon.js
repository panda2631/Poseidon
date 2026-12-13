import { IconButton } from '@mui/material';
import { useState } from 'react';
import clienteAxios from '@/config/axios';
import clienteAxiosCloud from '@/config/axiosCloud';
import { LightTooltip } from '@/components/Tooltip/LightTooltip';
import { DinIcon } from '@/components/ActionIcon/DinIcon';
import tenant from '@/tenants';


export const DinActionIcon = ({ despacho, disableClick = false, fetchData }) => {

  const [dinDocument, setDinDocument] = useState(despacho?.din_sigad?.url ?? undefined);

  //const [dinDocument, setDinDocument] = useState(despacho?.documentos_all?.find(element => element.titulo === 'Documento Din SIGAD')?.url ?? undefined);
  const [dinDocumentSigad, setDinDocumentSigad] = useState(despacho?.din_sigad?.url ?? undefined);
  const [error, setError] = useState(null);

  // get DIN
  async function getDocumentDin() {

    let numeroFolio;
    const numeroDespacho = despacho?.numero_despacho;

    // valida si folio es indefinido
    if (despacho?.folio_din && despacho?.folio_din !== '') {
      numeroFolio = despacho?.folio_din.slice(0, despacho.folio_din.length - 2);
    }

    const payload = {
      numero_despacho: numeroDespacho,
      folio: numeroFolio
    }

    const response = await clienteAxiosCloud.post('din-aduana/doc_din_unitario', payload);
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
      if (response.status === 200) {
        // update State document Din
        actualizarDocumentoDin(numeroDespacho);

      } else if (response.status === 400) {
        Swal.fire({
          icon: 'error',
          title: response.data?.title ? response.data?.title : "Error",
          text: response.data?.message ? response.data?.message : "Contactar con Soporte POSEIDON",
        })
      } 
      else {
        Swal.fire({
          icon: 'warning',
          title: 'Error no controlado',
          text: 'Favor contactar con Soporte POSEIDON',
        })
      }
    } catch (error) {
      if(error instanceof AxiosError && !!error.response){
        setError(error.response.data.message)
        console.log('aqui si')
      } else {
        setError("Error")
        console.log('aqui')
      }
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
    const response = await clienteAxios.post('/despachos/tesoreria/60886bc4eacf06000a601be2/search_by', payload);
    if (response.status === 200) {
      //Data responde con un array pero 1 sÃ³lo registro.
      //codigo ya no disponible 02112022
      //setDinDocument(response.data[0]?.documento_Din?.url);
      setDinDocument(response.data?.data[0]?.documento_Din?.url);
      if(response.data?.data[0]?.documento_Din.length < 1){
        setDinDocumentSigad(response.data?.data[0]?.din_sigad?.url);
      }
      //setDinDocumentSigad(response.data?.data[0]?.din_sigad?.url);
      Swal.fire({
        icon: 'success',
        title: 'Documento guardado',
        text: 'El documento DIN ya estÃ¡ disponible.',
      })
      fetchData && fetchData()
      //codigo ya no disponible 02112022
      //handleShowDocumentoDin(response.data[0]?.documento_Din?.url);
      // handleShowDocumentoDin(response.data[0]?.data[0]?.documento_Din?.url);
    } else {
      Swal.fire({
        icon: 'error',
        title: 'Â¡OcurriÃ³ un problema!',
        text: 'Se encontrÃ³ un problema al obtener documento DIN. Intentelo nuevamente',
      })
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

    } else if (dinDocument) {
      const name_url = dinDocument.split('/o/').pop().split('?').shift();
      const vizualizar_url = `${tenant.storage.documentsBaseUrl}/${name_url}`;
      window.open(vizualizar_url, '_blank').focus();

    } else if (despacho?.din_sigad?.url){
      // Revisa la respuesta consultada en el momento
      const name_url = despacho?.din_sigad?.url.split('/o/').pop().split('?').shift();
      const vizualizar_url = `${tenant.storage.documentsBaseUrl}/${name_url}`;
      window.open(vizualizar_url, '_blank').focus();
    } else {
      handleModalTgrNoDisponible();
    }

  }

  const handleModalTgrNoDisponible = () => {
    Swal.fire({
      icon: 'info',
      title: 'Documento No Disponible',
      text: 'El documento DIN aÃºn no se encuentra disponible.',
    })
  }

  return (
    <>
      {
        dinDocument ?
          <LightTooltip title="DIN Disponible / Clic para Ver" placement="top">
            <IconButton size='small' onClick={() => disableClick ? null : handleShowDocumentoDin()}>
              <DinIcon color={tenant.palette.primary.main} />
            </IconButton>
          </LightTooltip>
          :
          despacho?.din_sigad?.url ?
          <LightTooltip title="DIN Disponible / Clic para Ver" placement="top">
            <IconButton size='small' onClick={() => disableClick ? null : handleShowDocumentoDin()}>
              <DinIcon color={tenant.palette.primary.main} />
            </IconButton>
          </LightTooltip>
          :
          <>
            {
              despacho?.din_aceptado === true ?
                <LightTooltip title="DIN Aceptado / Clic para guardar" placement="top">
                  <IconButton size='small' onClick={() => disableClick ? null : getDocumentDin()}>
                    <DinIcon color={'#FFC107'} />
                  </IconButton>
                </LightTooltip>
                :
                <LightTooltip title="DIN Pendiente" placement="top">
                  <IconButton size='small' onClick={() => disableClick ? null : handleModalTgrNoDisponible()}>
                    <DinIcon />
                  </IconButton>
                </LightTooltip>
            }
          </>
      }
    </>
  )
}



