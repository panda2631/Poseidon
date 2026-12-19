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
   Divider,
   Grid
} from '@mui/material'

import { LoadingButton } from '@mui/lab';
import Edit from '@mui/icons-material/Edit';
import AddCircleIcon from '@mui/icons-material/AddCircle';

//ConexiÃ³n
import clienteAxios from '@/config/axios';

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


const AgregarCodigoAnalisisPago = ({ cliente, setActualizar, handleChange }) => {
   const [open, setOpen] = useState(false)
   const [data, setData] = useState([])
   const [codigoAnalisis, setCodigoAnalisis] = useState(undefined)
   const [loadingPut, setLoadingPut] = useState(false)


   async function obtenerData() {
      const url = '/traspaso/listar_cod_analisis'
      //DESEMBOLSOS POR PAGAR:"2103011"
      const filter = {
         cuenta: "2103011"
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
      setCodigoAnalisis(undefined)
   }


   async function agregarCodigoAnalisis() {
      try {
         const dataActualizada = {
            _id: cliente._id,
            // nombre: cliente.nombre,
            // alias: cliente.alias,
            // rut: cliente.rut,
            // banco: cliente.banco,
            // num_cuenta: cliente.num_cuenta,
            // tipo_cuenta: cliente.tipo_cuenta,
            // correo: cliente.correo,
            // status: cliente.status,
            // habilitado: cliente.habilitado,
            // cod_analisis: cliente.cod_analisis,
            // cod_analisis_pagar: codigoAnalisis.codigo ?? cliente.cod_analisis_pagar
            cuenta_mayor: "2103011",
            codigo: codigoAnalisis.codigo,
            descripcion: codigoAnalisis.descripcion
         }
         const url = 'traspaso/asignar_cod_analisis'
         setLoadingPut(true)
         const response = await clienteAxios.post(url, dataActualizada)
         if (response.status === 200) {
            setActualizar && setActualizar(true)
            handleChange && handleChange('cod_analisis_pagar', dataActualizada);
            cerrarModal()
         }
         setLoadingPut(false)
      } catch (err) {
         setLoadingPut(false)
         Swal.fire({
            icon: 'error',
            title: 'Oops...',
            text: `Ocurrio un error... ${err}`,
            showConfirmButton: true,
            timer: 3000
         })
      }
   }


   return (
      <Fragment>
         <Box display={'flex'} justifyContent={'left'} alignItems={'center'}>
            <Chip label={(cliente.analisis_pagar && cliente.cod_analisis_pagar)
               ? `${cliente?.analisis_pagar} (${cliente.cod_analisis_pagar})`
               : 'No Asignado'}
            />
            {cliente.rut ? (<IconButton children={cliente.analisis_pagar ? <Edit /> : <AddCircleIcon />} onClick={() => setOpen(true)} />) : <></>}
         </Box>

         <Modal open={open} onClose={cerrarModal}>
            <Box sx={styleBox}>
               <Typography variant='h5' color={'primary'}>Seleccione un cÃ³digo de anÃ¡lisis</Typography>
               <Divider sx={{ my: 1 }} />
               <Typography fontSize={12}>Cliente: {cliente.nombre}</Typography>
               <Typography fontSize={12}>
                  CÃ³digo Actual: {cliente.analisis_pagar ? `${cliente.analisis_pagar} (${cliente.cod_analisis_pagar})` : 'No Asignado'}
               </Typography>
               <Autocomplete
                  id="combo-box-codigo-analisis"
                  sx={{ my: 3 }}
                  options={data}
                  getOptionLabel={(option) => `${option.descripcion} (${option.codigo})`}
                  renderInput={(params) => <TextField {...params} />}
                  onChange={(_, value) => setCodigoAnalisis(value)}
               />
               <Box textAlign={'center'}>
                  <LoadingButton
                     variant={"contained"}
                     sx={{ mr: 2, width: 100 }}
                     onClick={agregarCodigoAnalisis}
                     loading={loadingPut}
                     disabled={!codigoAnalisis}
                  >
                     Ingresar
                  </LoadingButton>

                  <Button sx={{ color: '#fff', backgroundColor: '#a1a1a1', width: 100 }} onClick={cerrarModal} >
                     Cancelar
                  </Button>
               </Box>
            </Box>
         </Modal>
      </Fragment>
   )
}

export default AgregarCodigoAnalisisPago
