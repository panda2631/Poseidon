import { Fragment, useState, useCallback } from 'react'

import { timedSwal } from '@/helpers/swalHelpers';
import { useDropzone } from 'react-dropzone';
import { putSolicitudDocumentos, postFileUpload } from '@/api';
import { Button, Modal, Box, Grid, Typography, IconButton } from '@mui/material'
import Swal from 'sweetalert2';

//ICONS -IMG
import DeleteIcon from '@mui/icons-material/Delete';
import UploadIcon from '@mui/icons-material/Upload';
import iconDescarga from '@/icons/CarpetaDigital/descarga.svg';


const styleBox = {
   position: 'absolute',
   top: '50%',
   left: '50%',
   transform: 'translate(-50%, -50%)',
   width: 400,
   bgcolor: 'background.paper',
   border: '2px solid #fff',
   boxShadow: 24,
   p: 4,
   borderRadius: '8px'
}


const SubirUnDocumento = ({ nombreDocumento, despacho, usuarioLogeado, actualizarDocumentos }) => {
   const [open, setOpen] = useState(false)
   const [archivo, setArchivo] = useState(undefined);
   const [cargando, setCargando] = useState(false)

   const onDrop = useCallback(acceptedFiles => {
      if (acceptedFiles.length > 0) {
         setArchivo(acceptedFiles[0]);
      }
   }, [])

   const { getRootProps, getInputProps, isDragActive, fileRejections, isDragAccept } = useDropzone({ onDrop, multiple: false })

   const errorArchivo = isDragActive && !isDragAccept ? "#F5B7B1" : "#F4F6F8"


   function abrirModal() {
      setOpen(true)
   }


   function cerrarModal() {
      setArchivo(undefined)
      setOpen(false)
   }


   async function guardarDocumento() {
      setCargando(true)
      const extensionDocumento = archivo.name.split('.').pop();
      const nombreDocumento = archivo.name.split('.').shift();

      const formData = new FormData()
      formData.append('filename', nombreDocumento);
      formData.append('extension', extensionDocumento);
      formData.append('file', archivo);
      formData.append('nroDespacho', despacho.numero_despacho.toString())


      const resFileUpload = await postFileUpload(formData)

      if (resFileUpload.status === 200) {
         const url = resFileUpload.url
         const solicitud = {
            _id: despacho._id,
            usuario_ultima_modificacion: usuarioLogeado,
            documentos: [{ nombre: nombreDocumento, url: url }],
            terminado: true
         }

         const resPut = await putSolicitudDocumentos(solicitud)

         if (resPut) {
            if (actualizarDocumentos) actualizarDocumentos()
            setCargando(false)
            Swal.fire({
               icon: 'success',
               title: 'Documento Guardado',
               timer: 3000,
               timerProgressBar: true,
               showConfirmButton: false
            }).then(res => res && cerrarModal())
         } else {
            setCargando(false)
            timedSwal('error', 'Actualizar Solicitud', 'Tuvimos problemas para actualizar la informaciÃ³n de la solicitud. Por favor intente otra vez.')
         }
      }
      else {
         setCargando(false)
         timedSwal('error', 'Guardar Documento', 'OcurriÃ³ un error al intentar guardar el documento. Por favor intente otra vez.')
      }
   }


   return (
      <Fragment>
         <Button variant="outlined" onClick={abrirModal}>
            <UploadIcon fontSize="small" /> Subir
         </Button >
         <Modal open={open} onClose={cerrarModal}>
            <Box sx={styleBox}>
               <Grid container >
                  <Grid item xs={12} >
                     <Typography variant='h5' color={'primary'}>
                        Cargar documento
                     </Typography>
                     <Typography fontSize={'12px'}>
                        {nombreDocumento}
                     </Typography>
                  </Grid>
                  <Grid
                     item
                     xs={12}
                     align="center"
                     {...getRootProps()}
                     sx={{ backgroundColor: errorArchivo, outline: '1px dashed #EAEDED', borderRadius: '8px', mt: 2, py: 4 }}
                  >
                     <img src={iconDescarga} alt="icono descargar" />
                     <input {...getInputProps()} />
                     <Button sx={{ mt: 2, mb: 1 }} variant="contained">Subir </Button>
                     <Typography >Puedes arrojar el documento aquÃ­</Typography>
                  </Grid>
                  {archivo &&
                     <Fragment>
                        <Grid container mt={1} sx={{ backgroundColor: '#F4F6F8', cursor: 'pointer', borderRadius: '8px' }} onClick={() => setArchivo(undefined)}>
                           <Grid item my="auto" xs={10}  >
                              <Typography px={1} py={1}>{archivo.name}</Typography>
                           </Grid>
                           <Grid item xs={2}>
                              <IconButton aria-label="delete">
                                 <DeleteIcon />
                              </IconButton>
                           </Grid>
                        </Grid>
                        <Grid item xs={12} textAlign={'center'} sx={{ mt: 2 }}>
                           <Button variant="contained" onClick={guardarDocumento}>
                              {cargando ? 'Guardando...' : 'Guardar'}
                           </Button>
                        </Grid>
                     </Fragment>
                  }
               </Grid>
            </Box>
         </Modal>
      </Fragment>
   )
}

export default SubirUnDocumento

