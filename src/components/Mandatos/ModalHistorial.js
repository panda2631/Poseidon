import { Box, Button, Modal, Typography, Grid, IconButton, Snackbar, Alert } from '@mui/material'
import tenant from '@/tenants';
import { storageDocumentUrl } from '@/config/axios';
import { useState } from 'react';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CloseIcon from '@mui/icons-material/Close';
import ListIcon from '@mui/icons-material/List';
import { LightTooltip } from '@/views/MiGestionViewV2';

import Swal from 'sweetalert2';

export const ModalHistorial = ({ arrayDocumentos }) => {

  const [open, setOpen] = useState(false);

  return (
    <>
      {(arrayDocumentos?.length > 0) ?
        <LightTooltip title="Historial de documentos disponible" placement="top">
          <IconButton onClick={() => setOpen(true)} aria-label="historial de documentos disponible" color="primary">
            <ListIcon />
          </IconButton>
        </LightTooltip>
        :
        <LightTooltip title="Historial de documentos No disponible" placement="top">
          <IconButton onClick={() =>
            Swal.fire({
              icon: 'info',
              title: 'No existe historial de documentos',
            })
          } aria-label="historial de documentos no disponible">
            <ListIcon />
          </IconButton>
        </LightTooltip>
      }
      <Modal open={open} onClose={() => setOpen(false)}>
        <Box sx={style}>
          <Grid container>
            <Grid item xs={10} mb={3}>
              <Typography variant="h4" color="#00AB55">Historial de Mandatos</Typography>
            </Grid>
            <Grid item xs={2} align="right" mb={3}>
              <IconButton onClick={() => setOpen(false)}>
                <CloseIcon style={{ fontSize: '20px' }} />
              </IconButton>
            </Grid>
            <Grid item xs={2}>
              <Typography fontSize="14px" color="#637381" >Ver</Typography>
            </Grid>
            <Grid item xs={4}>
              <Typography fontSize="14px" color="#637381">Subido Por</Typography>
            </Grid>
            <Grid item xs={3}>
              <Typography fontSize="14px" color="#637381">Fecha Subida</Typography>
            </Grid>
          </Grid>
          <Grid container mt={1} sx={{ maxHeight: '400px', overflowY: 'auto' }}>
            {arrayDocumentos?.length > 0 &&
              [...arrayDocumentos].map((doc, index) =>
                // Array.isArray(doc.historial) && doc.historial.length > 0 ?
                //   doc.historial.map(hi => <Documento key={hi} documento={hi} />)
                //   :
                <Documento key={doc?._id || index} documento={doc} />
              )
            }
          </Grid>
        </Box>
      </Modal>
    </>
  )
};

const Documento = ({ documento, sinHistorial }) => {

  const [error, setError] = useState(false);

  let sinArchivo = (url) => {
    if (!url || url.length < 1 || sinHistorial === true)
      return {
        boxShadow: "0px 2px 6px #D4D4D4",
        borderRadius: "6px",
        padding: "5px",
        backgroundColor: '#B6BDC3', '&:hover': {
          boxShadow: "0px 2px 6px #D4D4D4",
          borderRadius: "6px",
          padding: "5px",
          backgroundColor: '#B6BDC3'
        }
      };
    else return { boxShadow: "0px 2px 6px #D4D4D4", borderRadius: "6px", padding: "5px" }
  }

  const handleShowDocumento = (url) => {
    if (url && !sinHistorial) {
      let name_url = url.split('/o/').pop().split('?').shift();
      let vizualizar_url = storageDocumentUrl(decodeURIComponent(name_url))
      window.open(vizualizar_url, '_blank').focus();

    }
    else {
      setError(true)
    }
  }

  return (
    <>
      <Grid item my={1} xs={12}>
        <Grid container>
          <Grid item xs={2}>
            <IconButton onClick={() => handleShowDocumento(documento.documento)} sx={{ ...sinArchivo(documento.documento) }}>
              <VisibilityIcon style={{ fontSize: '20px' }} />
            </IconButton>
          </Grid>
          <Grid item xs={4}>
            <Typography fontSize="14px" color="#a1abb3">{(documento.usuario_subida === '' || documento.usuario_subida === undefined) ? 'No Disponible' : documento.usuario_subida}</Typography>
          </Grid>
          <Grid item xs={3}>
            <Typography fontSize="14px" color="#637381">{documento.fecha_subida?.slice(0, 16).replace("T", ' ').replace('-', '/').replace('-', '/') ?? 'No Disponible'}</Typography>
          </Grid>
        </Grid>
      </Grid>
      <Snackbar open={error} autoHideDuration={6000} onClose={() => setError(false)} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert onClose={() => setError(false)} severity="error">
          AÃºn sin historial de archivos para este documento.
        </Alert>
      </Snackbar>
    </>
  )
}

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: '650px',
  bgcolor: 'background.paper',
  boxShadow: 24,
  borderRadius: '7px',
  p: 4,
};

export default ModalHistorial;



