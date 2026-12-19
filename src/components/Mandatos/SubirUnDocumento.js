import { Fragment, useState, useEffect, useCallback } from 'react'

import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import TextField from '@mui/material/TextField';

import { timedSwal } from '@/helpers/swalHelpers';
import { useDropzone } from 'react-dropzone';
import { putMandato, postFileUpload } from '@/api';
import { Button, ButtonIcon, Modal, Box, Grid, Typography, IconButton } from '@mui/material'
import Swal from 'sweetalert2';
//ICONS -IMG
import DeleteIcon from '@mui/icons-material/Delete';
import UploadIcon from '@mui/icons-material/Upload';
import iconDescarga from '@/icons/CarpetaDigital/descarga.svg';
import { formatDate } from '@fullcalendar/react';
import PostAddIcon from '@mui/icons-material/PostAdd';

//FORM GROUP
import FormGroup from '@mui/material/FormGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormControl from '@mui/material/FormControl';
import FormLabel from '@mui/material/FormLabel';

import { LightTooltip } from '@/views/MiGestionViewV2';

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


const SubirUnDocumento = ({ nombreDocumento, mandato, usuarioLogeado, fetchData, cliente }) => {
   const [open, setOpen] = useState(false)
   const [archivo, setArchivo] = useState(undefined);
   const [cargando, setCargando] = useState(false)

   const [fechaExpiracion, setFechaExpiracion] = useState("false")
   const [fechaExpiracionValue, setFechaExpiracionValue] = useState(undefined)
   const [tipoDocumento, setTipoDocumento] = useState("true")
   const [tipoMandato, setTipoMandato] = useState("fea")

   useEffect(() => {
      if (fechaExpiracion === 'false') {
         setFechaExpiracionValue(undefined)
      }
   }, [fechaExpiracion])

   const handleExpiracionChange = (event) => {
      setFechaExpiracion(event.target.value);
   };

   const handleTipoDocumentoChange = (event) => {
      setTipoDocumento(event.target.value);
   };

   const handleTipoMandatoChange = (event) => {
      setTipoMandato(event.target.value);
   };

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
      try {
         setCargando(true)
         const extensionDocumento = archivo.name.split('.').pop();
         const nombreDocumento = archivo.name.split('.').shift();
         const { _id } = JSON.parse(localStorage.getItem('UserLogged'))
         const formData = new FormData()

         //console.log(mandato);
         formData.append('filename', nombreDocumento);
         formData.append('extension', extensionDocumento);
         formData.append('file', archivo);
         formData.append('_id', cliente.id)


         const resFileUpload = await postFileUpload(formData)

         if (resFileUpload.status === 200) {
            let solicitud;
            const url = resFileUpload.url
            solicitud = {
               id: cliente.id,
               usuario_subida: _id,
               documento: url,
               tipo_documento: tipoMandato,
               tipo: tipoDocumento === "true" ? "importacion" : "exportacion"
               // fecha_subida: new Date() //temporal, este debe registrarse en backend
            }
            if (fechaExpiracion === "true") {
               solicitud = { ...solicitud, fecha_expiracion: fechaExpiracionValue, expiracion: true }
            } else {
               solicitud = { ...solicitud, fecha_expiracion: null, expiracion: false }
            }
            //console.log(solicitud);

            const resPut = await putMandato(solicitud)

            if (resPut) {
               fetchData()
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
               timedSwal('error', 'Actualizar Mandato', 'Tuvimos problemas para actualizar el documento de Mandato. Por favor intente otra vez.')
            }
         }
         else {
            setCargando(false)
            timedSwal('error', 'Guardar Documento', 'OcurriÃ³ un error al intentar guardar el documento. Por favor intente otra vez.')
         }
      } catch (error) {
         setCargando(false)
         timedSwal('error', 'Guardar Documento', 'OcurriÃ³ un error al intentar guardar el documento. Por favor intente otra vez.. ')
      }

   }


   return (
      <Fragment>
         <LightTooltip title="Subir Documento" placement="top">
            <IconButton onClick={abrirModal} aria-label="delete" color="primary">
               <PostAddIcon />
            </IconButton>
         </LightTooltip>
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
                  <Grid item my={1} xs={12} sx={{ textAlign: 'center' }}>
                     <FormControl component="fieldset">
                        <FormLabel component="legend">Fecha de ExpiraciÃ³n</FormLabel>
                        <RadioGroup aria-label="position" defaultValue={"false"} value={fechaExpiracion} onChange={handleExpiracionChange} row>
                           <FormControlLabel
                              value="true"
                              control={<Radio color="primary" />}
                              label="Si"
                              labelPlacement="top"
                           />
                           <FormControlLabel
                              value="false"
                              control={<Radio color="primary" />}
                              label="No"
                              labelPlacement="top"
                           />
                        </RadioGroup>
                     </FormControl>
                  </Grid>
                  {fechaExpiracion === "true" &&
                     <Grid item my={1} xs={12} sx={{ textAlign: 'center' }}>
                        <Grid item xs='auto' mb={2}>
                           <TextField
                              sx={{ minWidth: '190px' }}
                              size='small'
                              id='start'
                              label='Fecha de ExpiraciÃ³n'
                              type="date"
                              InputLabelProps={{
                                 shrink: true,
                              }}
                              value={fechaExpiracionValue}
                              onChange={(e) => { setFechaExpiracionValue(e.target.value) }}
                           />
                        </Grid>
                     </Grid>
                  }
                  <Grid item my={1} xs={12} sx={{ textAlign: 'center' }}>
                     <FormControl component="fieldset">
                        <FormLabel component='legend' sx={{ paddingBottom: '.5rem' }}>Tipo Documento</FormLabel>
                        <RadioGroup aria-label="position" defaultValue={"false"} value={tipoDocumento} onChange={handleTipoDocumentoChange} row>
                           <FormControlLabel
                              value="true"
                              control={<Radio color="primary" />}
                              label="ImportaciÃ³n"
                              labelPlacement="top"
                           />
                           <FormControlLabel
                              value="false"
                              control={<Radio color="primary" />}
                              label="ExportaciÃ³n"
                              labelPlacement="top"
                           />
                        </RadioGroup>
                     </FormControl>
                  </Grid>
                  <Grid item my={1} xs={12} sx={{ textAlign: 'center' }}>
                     <FormControl component="fieldset">
                        <FormLabel component='legend' sx={{ paddingBottom: '.5rem' }}>Tipo Mandato</FormLabel>
                        <RadioGroup aria-label="position" defaultValue={"fea"} value={tipoMandato} onChange={handleTipoMandatoChange} row>
                           <FormControlLabel
                              value="fea"
                              control={<Radio color="primary" />}
                              label="FEA"
                              labelPlacement="top"
                           />
                           <FormControlLabel
                              value="escritura"
                              control={<Radio color="primary" />}
                              label="ESCRITURA"
                              labelPlacement="top"
                           />
                           <FormControlLabel
                              value="notario"
                              control={<Radio color="primary" />}
                              label="NOTARIO"
                              labelPlacement="top"
                           />
                        </RadioGroup>
                     </FormControl>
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

