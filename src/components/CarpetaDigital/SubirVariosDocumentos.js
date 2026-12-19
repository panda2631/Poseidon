import { Fragment, useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone';

import { timedSwal } from '@/helpers/swalHelpers';
import { postFileUpload } from '@/api';
import { putSolicitudDocumentos } from '@/api';
import { Button, Modal, Box, Grid, Typography, IconButton, FormControlLabel, Checkbox } from '@mui/material'
import Swal from 'sweetalert2';

//ICONS -IMG
import DeleteIcon from '@mui/icons-material/Delete';
import iconDescarga from '@/icons/CarpetaDigital/descarga.svg';
import UploadIcon from '@mui/icons-material/Upload';

const styleBox = {
   position: 'absolute',
   top: '50%',
   left: '50%',
   transform: 'translate(-50%, -50%)',
   width: 700,
   bgcolor: 'background.paper',
   border: '2px solid #fff',
   boxShadow: 24,
   p: 4,
   borderRadius: '8px'
}


const SubirVariosDocumentos = ({ nombreDocumento, despacho, usuarioLogeado, actualizarDocumentos }) => {
   const copia = (value) => value === false ? true : value === true && false;

   const [open, setOpen] = useState(false)
   const [cargando, setCargando] = useState(false)
   const [archivo, setArchivo] = useState(undefined);

   const [documentos, setDocumentos] = useState([
      { nombre: 'Portada despacho SIGAD', checked: false },
      { nombre: 'Mandato de import.', checked: false },
      { nombre: 'Factura comercial', checked: false },
      { nombre: 'Certificado de seguro', checked: false },
      { nombre: 'Lista de empaque', checked: false },
      { nombre: 'Certificado de origen', checked: false },
      { nombre: 'Ultimo BL', checked: false },
      { nombre: 'Documentación Completa', checked: false }
   ])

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
      setOpen(false)
   }


   const changeOriginal = (valor, i) => {
      if (archivo) {
         let doc = [...documentos][i];
         let docs = [...documentos];

         doc.original = valor;
         docs[i] = doc;

         setDocumentos(docs);
      } else
         timedSwal("info", "Documento no encontrado", "Debe subir un documento primero.")
   }


   const handleChange = (name, value, index) => {
      let doc = documentos[index];
      doc.checked = value;

      let docs = [...documentos]
      docs[index] = doc;

      setDocumentos(docs);
   }


   const changeCopia = (valor, i) => {
      if (archivo) {
         let doc = [...documentos][i];
         let docs = [...documentos];

         doc.original = valor === true ? false : true;
         docs[i] = doc;

         setDocumentos(docs);
      } else
         timedSwal("info", "Documento no encontrado", "Debe subir un documento primero.")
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
         const documentosSeleccionados = documentos.filter(el => el.checked && el.nombre)
         const nombreDocumentosSeleccionados = documentosSeleccionados.map(item => item.nombre)
         const url = resFileUpload.url

         const solicitud = {
            _id: despacho._id,
            usuario_ultima_modificacion: usuarioLogeado,
            documentos: [{ nombre: nombreDocumento, url: url }],
            documentos_solicitados: nombreDocumentosSeleccionados,
            terminado: true
         }

         const resPut = await putSolicitudDocumentos(solicitud)

         if (resPut) {
            setCargando(false)
            if (actualizarDocumentos) actualizarDocumentos()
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
            <UploadIcon fontSize="small" />Subir
         </Button >
         <Modal open={open} onClose={cerrarModal}>
            <Box sx={styleBox}>
               <Grid container >
                  <Grid item xs={6} sx={{ pr: 2 }}>
                     <Grid container>
                        <Grid item xs={12} >
                           <Typography variant='h5' color={'primary'}>
                              Cargar documentos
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
                           sx={{ backgroundColor: errorArchivo, outline: "1px dashed #EAEDED", mt: 2, py: 4 }}
                        >
                           <img src={iconDescarga} alt="icono descargar" />
                           <input {...getInputProps()} />
                           <Button sx={{ mt: 2, mb: 1 }} variant="contained">Subir </Button>
                           <Typography >Puedes arrojar los documentos aquÃ­</Typography>
                        </Grid>
                        {archivo &&
                           <Grid container mt={1} sx={{ backgroundColor: "#F4F6F8", cursor: "pointer" }} onClick={() => setArchivo(undefined)}>
                              <Grid item my="auto" xs={10}  >
                                 <Typography px={1} py={1}>{archivo.name}</Typography>
                              </Grid>
                              <Grid item xs={2}>
                                 <IconButton aria-label="delete">
                                    <DeleteIcon />
                                 </IconButton>
                              </Grid>
                           </Grid>
                        }
                     </Grid>
                  </Grid>
                  <Grid item xs={6}>
                     <Grid item container>
                        <Grid item xs={12} mt={2}>
                           <Typography sx={{ fontWeight: 'bold', mb: 1 }} color='#237FDB'>Documentos Base</Typography>
                        </Grid>
                        {/* <Grid item xs={2} mt={2} align="center">
                           <Typography sx={{ fontSize: { xs: 12, lg: 14 }, mb: 1 }} >Original</Typography>
                        </Grid>
                        <Grid item xs={2} mt={2} align="center">
                           <Typography sx={{ fontSize: { xs: 12, lg: 14 }, mb: 1 }} >Copia</Typography>
                        </Grid> */}
                        {documentos.map((doc, i) =>
                           <>
                              <Grid item xs={12} my="auto">
                                 <FormControlLabel
                                    control={<Checkbox checked={doc.checked} onChange={v => handleChange("checked", v.target.checked, i)} />}
                                    label={<Typography sx={{ fontSize: { xs: "12px", lg: "14px" }, fontWeight: doc.checked ? "bold" : "normal" }}>{doc.nombre}</Typography>}
                                 />
                              </Grid>
                              {/* <Grid item xs={2} align="center">
                                 <Checkbox checked={doc.original === true ? true : false} onChange={v => changeOriginal(v.target.checked, i)} />
                              </Grid>
                              <Grid item xs={2} align="center">
                                 <Checkbox checked={copia(doc.original)} onChange={v => changeCopia(v.target.checked, i)} />
                              </Grid> */}
                           </>
                        )}
                     </Grid>
                  </Grid>
                  {archivo &&
                     <Grid item xs={12} textAlign={'center'} sx={{ mt: 2 }}>
                        <Button variant="contained" onClick={guardarDocumento}>
                           Guardar
                        </Button>
                     </Grid>
                  }
               </Grid>
            </Box>
         </Modal>
      </Fragment>
   )
}

export default SubirVariosDocumentos
