//React
import { useCallback, useEffect, useState } from 'react';
import { useDropzone } from 'react-dropzone';

//ConexiÃ³n
import clienteAxios from '@/config/axios';

//Material-ui
import { Box, Button, Grid, IconButton, Modal, Typography } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import UploadFileIcon from '@mui/icons-material/UploadFile';

//Complementos
import iconDescarga from '../../icons/CarpetaDigital/descarga.png';
import LightTooltipComponent from '../Tooltip/LightTooltip';
import Swal from 'sweetalert2';

const styleBox = {
   boxSizing: 'border-box',
   display: 'flex',
   flexWrap: 'wrap',
   position: 'absolute',
   top: '50%',
   left: '50%',
   transform: 'translate(-50%, -50%)',
   backgroundColor: '#fff',
   boxShadow: ' 0px 11px 15px -7px rgb(0 0 0 / 20%), 0px 24px 38px 3px rgb(0 0 0 / 14%), 0px 9px 46px 8px rgb(0 0 0 / 12%)',
   padding: '16px',
   borderRadius: '8px',
}


export default function UploadDocumentoListadoPrincipal({ openModal, setOpenModal, detalle, pago, cargarSolicitudes, indexDetalle }) {
   const [archivo, setArchivo] = useState(undefined);
   const [urlFactura, setUrlFactura] = useState(undefined)

   let stateDetalle = {
      numero_despacho: detalle.numero_despacho,
      nombreCliente: detalle.nombreCliente,
      tipo_solicitud: detalle.tipo_solicitud,
      cod_factura: detalle.cod_factura,
      num_factura: detalle.num_factura,
      fecha_factura: detalle.fecha_factura !== '' ? detalle.fecha_factura : '',
      monto: detalle.monto,
      documento: urlFactura,
   };


   const onDrop = useCallback(acceptedFiles => {
      if (acceptedFiles.length > 0) {
         setArchivo(acceptedFiles[0]);
         uploadFile(acceptedFiles[0])
      }
   }, [])


   const { getRootProps, getInputProps, isDragActive, fileRejections, isDragAccept } = useDropzone({
      onDrop,
      multiple: false
   })

   const errorArchivo = isDragActive && !isDragAccept ? "#F5B7B1" : "#F4F6F8";

   useEffect(() => {
      if (fileRejections.length > 0) {
         alert("Solo puedes subir un archivo.");
      }
   }, [fileRejections])


   function cerrarModal() {
      setOpenModal(false)
      setArchivo(undefined)
   }


   async function uploadFile(file) {
      const fileExt = file.name.split('.').pop();
      const name = file.name.split('.').shift();
      const body = new FormData();
      body.append('filename', name);
      body.append('extension', fileExt);
      body.append('file', file);
      const res = await clienteAxios.post(
         'file/upload',
         body,
         { headers: { 'Content-Type': 'multipart/form-data' } }
      );
      if (res.data.status === 200) {
         setUrlFactura(res.data.url);
      } else {
         Swal.fire({
            icon: 'warning',
            title: 'Carga Erronea',
            text: 'No se pudo subir el archivo seleccionado, por favor intente nuevamente.'
         })
      }
   }


   async function actualizarInformacion() {
      const solicitud = {
         _id: pago._id,
         detalle: stateDetalle,
      };

      try {
         const response = await clienteAxios.put('pagos', solicitud);
         if (response.status === 200) {
            if (response.data.status === 404) {
               Swal.fire({
                  icon: 'warning',
                  title: 'Problemas al actualizar',
                  text: 'La factura no se ha podido actualizar correctamente.'
               });
               return;
            } else {
               Swal.fire({
                  icon: 'success',
                  title: 'Solicitud actualizada',
                  text: 'La factura ingresada fue actualizada con Ã©xito.'
               }).then(res => {
                  if (res) {
                     cargarSolicitudes(true)
                     cerrarModal()
                  }
               });
            }
         } else {
            Swal.fire({
               icon: 'error',
               title: 'Factura no actualizada',
               text: 'Ocurrio un error al intentar actualizar la factura. Intente nuevamente.',
            });
         }
      } catch (error) {
         Swal.fire({
            icon: 'error',
            title: 'Ocurrio un error',
            text: 'Lo sentimos, no hemos podido actualizar la factura en estos momentos. Intente mÃ¡s tarde.',
         });
      }
      ;
   };


   return (
      <>
         <LightTooltipComponent
            title={detalle.documento ? 'Remplazar factura actual' : 'Subir factura'}
            placement={'top'}
            children={<IconButton children={<UploadFileIcon />} onClick={() => setOpenModal(true)} />}
         />

         <Modal open={openModal} onClose={cerrarModal} BackdropComponent='static'>
            <Box sx={styleBox}>
               <Grid container>
                  <Grid
                     {...getRootProps()}
                     item
                     xs={12}
                     align="center"
                     sx={{
                        backgroundColor: errorArchivo,
                        outline: "1px dashed #EAEDED",
                        minHeight: "20vh",
                        mb: 2
                     }}
                  >
                     {
                        pago.num_comp_egreso &&
                        <Typography fontSize={12} marginTop={2}>NÃºmero de egreso {pago.num_comp_egreso}</Typography>
                     }
                     <Typography fontSize={12} marginTop={1}>Cliente {detalle.nombreCliente}</Typography>

                     {
                        detalle.documento &&
                        <Typography fontSize={12} fontWeight={'bold'} marginTop={4}>
                           Recuerda que ya existe una factura en el sistema para este despacho.
                        </Typography>
                     }

                     <img style={{ marginTop: "1rem" }} src={iconDescarga} alt="icono descargar" />
                     <input {...getInputProps()} />
                     <Button sx={{ mt: 2, mb: 1 }} variant="contained">
                        Subir
                     </Button>
                     <Typography sx={{ my: 3 }} fontSize={12}>Puedes arrastrar el documento aquÃ­</Typography>
                  </Grid>

                  {
                     archivo &&
                     <Grid
                        container
                        sx={{ backgroundColor: '#F4F6F8', cursor: 'pointer', mb: 2, borderRadius: '8px' }}
                        onClick={() => setArchivo(undefined)}
                     >
                        <Grid item my="auto" xs={11}>
                           <Typography px={1} py={1}>{archivo.name}</Typography>
                        </Grid>
                        <Grid item xs={1}>
                           <IconButton aria-label="delete">
                              <DeleteIcon />
                           </IconButton>
                        </Grid>
                     </Grid>
                  }

                  <Grid item xs={6} textAlign={'center'}>
                     <Button variant='contained' onClick={actualizarInformacion} disabled={!archivo}>
                        Guardar
                     </Button>
                  </Grid>
                  <Grid item xs={6} textAlign={'center'}>
                     <Button variant='contained' color='secondary' onClick={cerrarModal}>
                        Cancelar
                     </Button>
                  </Grid>
               </Grid>
            </Box>
         </Modal>
      </>
   )
}

