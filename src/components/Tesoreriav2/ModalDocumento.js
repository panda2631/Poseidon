import { Box, Grid, Modal, Button } from '@mui/material';
import { makeStyles } from '@/utils/makeStylesCompat';
import { storageDocumentUrl } from '@/config/axios';
import React, { useEffect, useState } from 'react';
import { ColorButtonGrey } from '@/styles';
import { LightTooltip } from '@/views/MiGestionViewV2';

import iconDocumento from '@/icons/Tesoreria/tgr_document.svg';

const ModalDocumento = ({ isCaja, urlDocumento }) => {
  const classes = useStyles();
  const [documentoTgr, setDocumentoTgr] = useState(undefined);
  const [show, setShow] = useState(false);

  function abrirModal() {
    setShow(true);
    handleShowDocumentoTgr();
  }

  const handleShowDocumentoTgr = () => {
    if (urlDocumento) {
      const name_url = urlDocumento.split('/o/').pop().split('?').shift();
      const vizualizar_url = storageDocumentUrl(decodeURIComponent(name_url));
      setDocumentoTgr(vizualizar_url);
    }
  }

  useEffect(() => {
    handleShowDocumentoTgr();
  }, [urlDocumento]);

  const esPdf = urlDocumento && documentoTgr?.includes('.pdf');

  return (
    <>
      <Revision
        name={documentoTgr ? 'Comprobante de Pago TGR' : 'Sin Documento'}
        isActive={documentoTgr ? true : false}
        icon={iconDocumento}
        claseInactiva={!documentoTgr && classes.inactiveSvg}
        onClick={documentoTgr && abrirModal}
      />
      <Modal
        open={show}
        onClose={() => setShow(false)}
      >
        <Box sx={style}>
        <Grid gap={2} >
            {
              esPdf
                ? <iframe align={'center'} width='900px' height='570px' src={documentoTgr} title='Documento TGR'></iframe>
                : 
                (
                  isCaja ? <iframe align={'center'} width='980px' height='520px' src={documentoTgr} title='Documento TGR'></iframe> 
                  : <iframe align={'center'} width='520px' height='520px' src={documentoTgr} title='Documento TGR'></iframe>
                )
            }
          </Grid>
          <Grid container className="no-print">
            <Grid item xs={6} sx={{ my: 2, textAlign: 'center' }}>
              <ColorButtonGrey sx={{ width: '120px' }} onClick={() => setShow(false)}>
                Cerrar
              </ColorButtonGrey>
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
};

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  bgcolor: 'background.paper',
  boxShadow: 24,
  p: 0,
  borderRadius: '8px'
};

const Revision = ({ name, isActive, icon, claseInactiva, onClick }) => {
  return (
    <LightTooltip title={name} placement="top">
      <img
        src={icon}
        className={!isActive && claseInactiva}
        alt={name}
        width="26px"
        height="26px"
        style={{ display: 'inline', marginRight: '16px' }}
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

export default ModalDocumento;

