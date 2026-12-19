"use client";

//React
import { useEffect, useState } from 'react';

//Material-ui
import { Box, Button, Modal, IconButton } from '@mui/material';
import Folder from '@mui/icons-material/Folder';

//Componentes
import { LightTooltip } from '@/views/MiGestionViewV2';
import ProgresoCarpetaEjecutivo from './progresoCarpetaExpo';

import TokenValidator from '../TokenValidator'; // Importa TokenValidator

//Complementos
import iconFolder from '@/icons/folder.svg';
const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: '95%',
  maxHeight: '98vh',
  overflowY: 'auto',
  bgcolor: 'background.paper',
  boxShadow: 24,
  p: 4,
};


const CarpetaDigitalModalExpo = ({ despacho, soloIcono, mobile, setModalCarpetaCerrado, arrayDocumentos, cantidadDocumentos, fetchData, disableClick = false }) => {

  // Despachos Extras
  const [despachosExtras, setDespachosExtras] = useState([]);
  const [show, setShow] = useState(false);
  const [existenDocumentos, setExistenDocumentos] = useState(false)
  const [existenDocsAdicionales, setExistenDocsAdicionales] = useState(false)


  useEffect(() => {
    // if(despacho.numero_despacho === '957822'){
    //   console.log(despacho)
    //   console.log(arrayDocumentos);
    // }
    //se declaran variables para que comienzen inicializados
    let conDocumento = [];
    let conDocAdicionales = [];
    //se valida que el valor sea un arreglo
    if(Array.isArray(arrayDocumentos)){
      //se setean los valores dependiendo del tipo de documento
      conDocumento = arrayDocumentos.filter((doc)=> doc.base === true && doc.url);
      conDocAdicionales = arrayDocumentos.filter((doc)=> doc.base !== true);
    }
    // const conDocumento = [...arrayDocumentos].slice(0, 7).filter(el => el.url)
    // const conDocAdicionales = [...arrayDocumentos].slice(7, arrayDocumentos.length).filter(el => el.url)
    if (conDocumento.length > 0) setExistenDocumentos(true)
    if (conDocAdicionales.length > 0) setExistenDocsAdicionales(true)
  }, [arrayDocumentos])


  function handleClose() {
    if (fetchData) fetchData()
    setDespachosExtras([]);
    setModalCarpetaCerrado(true)
    setShow(false)
  }


  return (
    <>

    <TokenValidator/>
    
      {
        mobile && soloIcono
          ?
          <Button sx={{ backgroundColor: '#404040' }} variant='contained' onClick={() => setShow(true)}>
            <Folder sx={{color: existenDocumentos ? '#00AB55' : existenDocsAdicionales ? '#FFC107' : '' }} />
          </Button>
          : soloIcono && !mobile
            ?
            <LightTooltip title="Carpeta digital" placement="top">
              <IconButton onClick={() => disableClick ? null : setShow(true)} size='small'>
                <Folder sx={{color: existenDocumentos ? '#00AB55' : existenDocsAdicionales ? '#FFC107' : '' }}  />
              </IconButton>
            </LightTooltip>
            :
            <Button sx={{ mr: 1 }} onClick={() => disableClick ? null : setShow(true)} variant="contained">
              Carpeta Digital
              <img style={{ marginLeft: '10px' }} src={iconFolder} alt='folder' />
            </Button>
      }

      <Modal open={show} onClose={handleClose}>
        <Box sx={style} borderRadius={1}>
          <ProgresoCarpetaEjecutivo
            despacho={despacho}
            arrayDocumentos={arrayDocumentos}
            onClose={handleClose}
            setDespachosExtras={setDespachosExtras}
            despachosExtras={despachosExtras}
            cantidadDocumentos={cantidadDocumentos}
            fetchData={fetchData}
          />
        </Box>
      </Modal>
    </>
  )
};

export default CarpetaDigitalModalExpo;



