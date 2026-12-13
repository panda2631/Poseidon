import { Button, Grid, IconButton, Modal, Box } from "@mui/material"
import { LightTooltip } from '@/components/Tooltip/LightTooltip'
import PaidIcon from '@mui/icons-material/Paid';
import { useEffect, useState } from 'react';
import Swal from 'sweetalert2';
import clienteAxiosCloud from '@/config/axiosCloud';
import clienteAxios from '@/config/axios';

import iconSinPagoDapi from '@/icons/MiGestion/paid_gray_dapi.svg'
import LightTooltipComponent from '../Tooltip/LightTooltip';
import tenant from '@/tenants';

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  bgcolor: 'background.paper',
  p: 1,
  borderRadius: '8px'
};

export const TgrActionIcon = ({ despacho, disableClick = false, fetchData }) => {

  const urlDocumento = despacho?.documento_tgr?.url;
  const [show, setShow] = useState(false);
  const [tgrDocument, setTgrDocument] = useState(urlDocumento);

  // get TGR
  async function getDocumentTgr() {

    let folio;
    const numero_despacho = despacho.numero_despacho;
    const rut = (despacho?.rutCliente).slice(0, -1);

    // valida si folio es indefinido
    if (despacho?.folio_din && despacho?.folio_din !== '') {
      folio = despacho?.folio_din.slice(0, despacho.folio_din.length - 2);
    }
    try {
      Swal.fire({
        html:
          `<img src="https://systemsweb.net/wp-content/uploads/2021/01/bot.jpg" height="200" style="margin-left: 24%" alt="bot" />` +
          `<h1 style="color: ${tenant.palette.primary.main}">Cargando Documento</h1>` +
          '<br/>',
        showCloseButton: true,
        showCancelButton: false,
        showConfirmButton: false,
        timer: 2000,
        timerProgressBar: true
      })
      const payload = {
        numero_despacho: numero_despacho,
        folio: folio,
        rut: rut
      }
      const response = await clienteAxiosCloud.post('/documento_tgr/unitario', payload);
      if (response.data.status === 404) {
        Swal.fire({
          icon: 'info',
          title: 'Documento no pagado',
          text: 'El documento TGR aÃºn no se encuentra disponible.',
        })
      } else if (response.status === 200) {
        //Funcion que actualizarÃ¡ la visualizacion del Documento TGR.
        actualizarDocumentoTgr(numero_despacho);
      }
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Error inesperado',
        text: error
      })
    }
  }

  // actualizar documento TGR
  async function actualizarDocumentoTgr(numero_despacho) {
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
      // let documentoTGR = despacho.documento_tgr || despacho?.documentos?.find(element => element.titulo === 'Comprobante de Pago TGR');
      handleShowDocumentoTgr(response.data?.data[0]?.documento_tgr?.url);
      fetchData && fetchData()

    }
  }

  // show documento TGR
  const handleShowDocumentoTgr = (tgrDocumentUrl) => {
    // let tgrDocumento = tgrDocumentUrl
    if (tgrDocumentUrl) {
      const name_url = tgrDocumentUrl?.split('/o/').pop().split('?').shift();
      const vizualizar_url = `${tenant.storage.documentsBaseUrl}/${name_url}`;
      setTgrDocument(vizualizar_url);
    } 
  }
  
  useEffect(() => {
    handleShowDocumentoTgr(urlDocumento);
  }, [urlDocumento]);

  // abrir modal
  function handleChangeOpen() {
    setShow(true);
    handleShowDocumentoTgr();
  }

  const handleModalTgrNoDisponible = () => {
    Swal.fire({
      icon: 'info',
      title: 'Documento No Disponible',
      text: 'El documento TGR aÃºn no se encuentra disponible.',
    })
  }

  const esPdf = tgrDocument && tgrDocument?.includes('.pdf');
  const isCaja = despacho.documento_tgr?.caja;

  return (
    <>
      {(despacho?.tipo_operacion === 'DAPI ANTICIPADO' ||
        despacho?.tipo_operacion === 'DAPI EXP.NORMAL' ||
        despacho?.tipo_operacion === 'DAPI NORMAL' ||
        despacho?.tipo_operacion === 'DAPI DI CTDO NORMAL' ||

        despacho?.tipo_operacion === 'DAT PAGO NORMAL' ||
        despacho?.tipo_operacion === 'DAT PAGO ANTIC.' ||
        despacho?.tipo_operacion === 'DAT FERIAS NORMAL' ||
        despacho?.tipo_operacion === 'DAT FERIAS ANTIC.' ||

        despacho?.tipo_operacion === 'DAT S/PAGO NORMAL' ||
        despacho?.tipo_operacion === 'DAT S/PAGO ANTIC.' ||

        despacho?.tipo_operacion === 'DAPI NOR. ROT.' ||
        despacho?.tipo_operacion === 'DAPI ANT. ROT.' ||

        despacho?.tipo_operacion === 'DAPE 473 ANTIC.' ||

        despacho?.tipo_operacion === 'DAPE 224 NORMAL' ||
        despacho?.tipo_operacion === 'DAPE 224 ANTIC.' ||
        despacho?.tipo_operacion === 'NORMAL DAPE 473 NORMAL' ||
        despacho?.tipo_operacion === 'DAPE 135 NORMAL' ||
        despacho?.tipo_operacion === 'DAPE 135 ANTIC.' ||

        despacho?.tipo_operacion === 'DATPA DCTO.28 NORMAL' ||
        despacho?.tipo_operacion === 'DATPA DCTO.28 ANTICIPADO' ||

        despacho?.tipo_operacion === 'IMPORT. GARANT. ANT.' ||

        despacho?.tipo_operacion === 'Test')
        ?
        <LightTooltipComponent
          title={'Sin Pago'}
          placement={'top'}
          children={<img src={iconSinPagoDapi} />}
        />
        : tgrDocument
          ?
          <LightTooltip title="Documento TGR Disponible" placement="top">
            <IconButton size='small' onClick={() => disableClick ? null : handleChangeOpen()}>
              <PaidIcon sx={{ color: tenant.palette.primary.main }} />
            </IconButton>
          </LightTooltip>
          :
          <>
            {
              despacho?.din_aceptado === true ?
                <LightTooltip title="Documento TGR Pendiente / Buscar Documento" placement="top">
                  <IconButton size='small' onClick={() => disableClick ? null : getDocumentTgr()}>
                    <PaidIcon sx={{ color: 'default' }} />
                  </IconButton>
                </LightTooltip>
                :
                <LightTooltip title="Documento TGR Pendiente" placement="top">
                  <IconButton size='small' onClick={() => disableClick ? null : handleModalTgrNoDisponible()}>
                    <PaidIcon />
                  </IconButton>
                </LightTooltip>
            }
          </>
      }
      <Modal open={show} onClose={() => setShow(false)}>
        <Box sx={style}>

          <Grid gap={2}>
          {
              esPdf
                ? <iframe align={'center'} width='900px' height='570px' src={tgrDocument} title='Documento TGR'></iframe>
                : 
                (
                  isCaja ? <iframe align={'center'} width='980px' height='520px' src={tgrDocument} title='Documento TGR'></iframe> 
                  : <iframe align={'center'} width='540px' height='570px' src={tgrDocument} title='Documento TGR'></iframe>
                )
            }
          </Grid>
          <Grid container className="no-print">
            <Grid item xs={6} sx={{ my: 2, textAlign: 'center' }}>
              <Button variant='outlined' sx={{ width: '120px' }} onClick={() => setShow(false)}>
                Cerrar
              </Button>
            </Grid>
            <Grid item xs={6} sx={{ my: 2, textAlign: 'center' }}>
              <Button variant='contained' sx={{ width: '120px' }} onClick={() => window.print()}>
                Imprimir
              </Button>
            </Grid>
          </Grid>

        </Box>
      </Modal>
    </>
  )
}





