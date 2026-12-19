//React
import { useState, useEffect, Fragment } from 'react'

//Material-ui
import {
   Modal,
   Typography,
   Chip,
   IconButton,
   Box,
   Autocomplete,
   TextField,
   Button,
   Divider
} from '@mui/material'

import { LoadingButton } from '@mui/lab';
import Edit from '@mui/icons-material/Edit';
import AddCircleIcon from '@mui/icons-material/AddCircle';

//ConexiÃ³n
import clienteAxios from '@/config/axios';
import tenant from '@/tenants';

//Complementos
import Swal from 'sweetalert2';

const styleBox = {
   position: 'absolute',
   top: '50%',
   left: '50%',
   transform: 'translate(-50%, -50%)',
   width: 400,
   bgcolor: 'background.paper',
   boxShadow: 24,
   borderRadius: '8px',
   p: 4,
};


const AgregarCodigoGA = ({ cliente, setActualizar }) => {
   const [open, setOpen] = useState(false)
   const [data, setData] = useState([])
   const [codigoGA, setCodigoGA] = useState(undefined)
   const [loadingPut, setLoadingPut] = useState(false)

   // buscamos en cuentas_mayores el registro que tenga GA
   const cuentaGA = cliente.cuentas_mayores?.find(cm => cm.GA)

   async function obtenerData() {
      const url = `${tenant.endpoints.soapBaseUrl}/listar_GA`
      const filter = {
         cuenta: "1108003"   // ðŸ‘ˆ usa la cuenta mayor que corresponde a GA
      }
      try {
         const res = await clienteAxios.post(url, filter)
         if (res.status === 200) {
            setData(res.data.data)
         }
      } catch (error) {
         setData([error])
      }
   }

   useEffect(() => {
      if (open) {
         obtenerData()
      }
   }, [open])

   function cerrarModal() {
      setOpen(false)
      setCodigoGA(undefined)
   }

   async function agregarCodigoGA() {
      try {
         const dataActualizada = {
            _id: cliente._id,
            cuenta_mayor: "1108003",  // ðŸ‘ˆ la de GA
            codigo: codigoGA.codigo,
            nombreGiro: codigoGA.descripcion,
            GA: codigoGA.GA ?? codigoGA.codigo  // ðŸ‘ˆ depende de cÃ³mo lo devuelva tu API
         }

         const url = `${tenant.endpoints.soapBaseUrl}/asignar_GA`
         setLoadingPut(true)
         const response = await clienteAxios.post(url, dataActualizada)

         if (response.status === 200) {
            setActualizar && setActualizar(true)
            cerrarModal()
         }
         setLoadingPut(false)
      } catch (err) {
         setLoadingPut(false)
         Swal.fire({
            icon: 'error',
            title: 'Oops...',
            text: `OcurriÃ³ un error... ${err}`,
            showConfirmButton: true,
            timer: 3000
         })
      }
   }

   return (
      <Fragment>
         <Box display={'flex'} justifyContent={'left'} alignItems={'center'}>
            <Chip 
               label={cuentaGA
                  ? `${cuentaGA.nombreGiro} (${cuentaGA.GA})`
                  : 'No Asignado'
               }
            />
            {cliente.rut && (
               <IconButton 
                  children={cuentaGA ? <Edit /> : <AddCircleIcon />} 
                  onClick={() => setOpen(true)} 
               />
            )}
         </Box>

         <Modal open={open} onClose={cerrarModal}>
            <Box sx={styleBox}>
               <Typography variant='h5' color={'primary'}>
                  Seleccione un cÃ³digo GA
               </Typography>
               <Divider sx={{ my: 1 }} />
               <Typography fontSize={12}>Cliente: {cliente.nombre}</Typography>
               <Typography fontSize={12}>
                  CÃ³digo Actual: {cuentaGA ? `${cuentaGA.descripcion} (${cuentaGA.GA})` : 'No Asignado'}
               </Typography>
               <Autocomplete
                  id="combo-box-codigo-ga"
                  sx={{ my: 3 }}
                  options={data}
                  getOptionLabel={(option) => `${option.descripcion} (${option.codigo})`}
                  renderInput={(params) => <TextField {...params} />}
                  onChange={(_, value) => setCodigoGA(value)}
               />
               <Box textAlign={'center'}>
                  <LoadingButton
                     variant={"contained"}
                     sx={{ mr: 2, width: 100 }}
                     onClick={agregarCodigoGA}
                     loading={loadingPut}
                     disabled={!codigoGA}
                  >
                     Ingresar
                  </LoadingButton>

                  <Button 
                     sx={{ color: '#fff', backgroundColor: '#a1a1a1', width: 100 }} 
                     onClick={cerrarModal} 
                  >
                     Cancelar
                  </Button>
               </Box>
            </Box>
         </Modal>
      </Fragment>
   )
}

export default AgregarCodigoGA

