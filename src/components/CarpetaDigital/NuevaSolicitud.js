import { Fragment, useState } from 'react';
import { useQuery } from 'react-query';

import { Box, Button, Modal, Typography, Divider, TextField, Autocomplete, Badge, IconButton, Grid } from '@mui/material'
import { postSolicitudDocumentos, getUsuariosSolicitudDocumento, NO_REFRESH } from '@/api';

import { timedSwal } from '@/helpers/swalHelpers';
import { Close } from '@mui/icons-material';
import Swal from 'sweetalert2';

//ICONS - IMG
import DeleteIcon from '@mui/icons-material/Delete';
import SendIcon from '@mui/icons-material/Send';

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
};


const NuevaSolicitud = ({ numeroDespacho, actualizarSolicitudes }) => {
   const { nombres, apellidos } = JSON.parse(localStorage.UserLogged)
   const nombreUsuarioLogeado = `${nombres} ${apellidos}`

   const { data: usuarios } = useQuery('Usuarios', getUsuariosSolicitudDocumento, NO_REFRESH);

   const [open, setOpen] = useState(false)
   const [cargando, setCargando] = useState(false)
   const [documentosAgregados, setDocumentosAgregados] = useState([])
   const [state, setState] = useState({ para: '', tipoDocumento: '' })

   const arrayDoc = [
      'Portada despacho SIGAD',
      'Mandato de import.',
      'Factura comercial',
      'Certificado de seguro',
      'Lista de empaque',
      'Certificado de origen',
      'Ultimo BL ',
      'Varios Documentos'
   ]


   function abrirModal() {
      setOpen(true)
   }


   function cerrarModal() {
      setOpen(false)
      setDocumentosAgregados([])
      setState({ para: '', tipoDocumento: '' })
   }


   function agregarDocumento() {
      setDocumentosAgregados([...documentosAgregados, state.tipoDocumento])
   }


   function borrarDocumento(index) {
      const copiaDocumentosAgregados = [...documentosAgregados]
      copiaDocumentosAgregados.splice(index, 1)
      setDocumentosAgregados(copiaDocumentosAgregados)
   }


   function handleChange(variable, valor) {
      setState({ ...state, [variable]: valor })
   }


   async function enviarSolicitud() {
      setCargando(true)
      const solicitud = {
         numero_despacho: numeroDespacho,
         solicitante: nombreUsuarioLogeado,
         solicitado: state.para,
         documentos_solicitados: documentosAgregados,
      }
      const res = await postSolicitudDocumentos(solicitud)

      if (res.status === 200) {
         setCargando(false)
         Swal.fire({
            icon: 'success',
            title: 'Solicitud enviada',
            timerProgressBar: true,
            timer: 3000,
            showConfirmButton: false
         }).then(res => {
            if (res) {
               actualizarSolicitudes()
               cerrarModal()
            }
         })
      } else {
         setCargando(false)
         timedSwal('error', 'Solicitud de documento', 'OcurriÃ³ un problema al intentar enviar esta solicitud. Intente mÃ¡s tarde.')
      }
   }


   return (
      <>
         <Button onClick={abrirModal}>
            <SendIcon /> Solicitud
         </Button>
         <Modal open={open}>
            <Box sx={styleBox}>
               <Grid container direction={'row'} justifyContent={'space-between'} alignItems={'center'}>
                  <Grid item>
                     <Typography variant='h6' color={'primary'}>Crear solicitud</Typography>
                  </Grid>
                  <Grid item>
                     <IconButton children={<Close />} onClick={cerrarModal} />
                  </Grid>
               </Grid>
               <Divider sx={{ mb: 2 }} />
               <Autocomplete
                  sx={{ mb: 1 }}
                  options={usuarios}
                  getOptionLabel={(option) => option}
                  onChange={(_, valor) => handleChange('para', valor)}
                  renderInput={(params) =>
                     <TextField
                        {...params}
                        label='Para'
                        variant="outlined"
                        size="small"
                     />
                  }
               />
               <Box display={'flex'}>
                  <Autocomplete
                     sx={{ mb: 1, width: '240px' }}
                     options={arrayDoc}
                     getOptionLabel={(option) => option}
                     onChange={(_, valor) => handleChange('tipoDocumento', valor)}
                     renderInput={(params) =>
                        <TextField
                           {...params}
                           label='Tipo documento'
                           variant="outlined"
                           size="small"
                        />
                     }
                  />

                  <Button
                     variant="contained"
                     sx={{ ml: 1, height: '40px' }}
                     onClick={agregarDocumento}
                     disabled={state.tipoDocumento === '' || !state.tipoDocumento}
                  >
                     Agregar
                  </Button>
               </Box>

               <Typography color={'primary'}>
                  Documentos agregados
               </Typography>

               <Divider sx={{ mb: 1 }} />
               <Grid container maxHeight={'200px'} overflow={'auto'}>
                  {documentosAgregados.length > 0
                     ?
                     documentosAgregados.map((element, index) =>
                        <Fragment key={index}>
                           <Grid item xs={2} textAlign={'center'}>
                              <Badge badgeContent={index + 1} color={'primary'} />
                           </Grid>
                           <Grid item xs={8}>
                              <Typography >{element}</Typography>
                           </Grid>
                           <Grid item xs={2} textAlign='right'>
                              <IconButton size="small" onClick={() => borrarDocumento(index)} children={<DeleteIcon fontSize="small" />} />
                           </Grid>
                        </Fragment>
                     )
                     :
                     <Typography fontSize={'12px'} >Por favor agrege un documento a la solicitud...</Typography>
                  }
               </Grid>
               <Box textAlign={'center'} sx={{ mt: 4 }}>
                  <Button
                     variant="contained"
                     disabled={state.para === '' || !state.para || documentosAgregados.length === 0}
                     onClick={enviarSolicitud}
                  >
                     {cargando ? 'Enviando...' : 'Enviar'}
                  </Button>
               </Box>
            </Box>
         </Modal>
      </>
   )
}

export default NuevaSolicitud
