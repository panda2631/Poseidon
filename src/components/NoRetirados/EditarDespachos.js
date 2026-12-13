
import { useQuery } from 'react-query';
import { timedSwal } from '@/helpers/swalHelpers';
import { tipeoSoloNumero } from '@/utils/validaciones';
import { updateArrayDespachos } from '@/api';
import { getAduanas, getNaves, NO_REFRESH } from '@/api'
// import clienteAxios from '@/config/axios';
import LightTooltipComponent from '@/components/Tooltip/LightTooltip'
import { Button, Modal, Box, Typography, Divider, TextField, Autocomplete, Grid } from '@mui/material'
import EditRounded from '@mui/icons-material/EditRounded'

const style = {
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


const EditarDespachos = ({ data, fetchData }) => {
   const { data: naves } = useQuery('Naves', getNaves, NO_REFRESH);
   const { data: aduanas } = useQuery('Aduanas', getAduanas, NO_REFRESH);

   const [open, setOpen] = useState(false)
   const [noGuardar, setNoGuardar] = useState(true)
   // const [offManifiesto, setOffManifiesto] = useState(true);
   // const [dataManifiesto, setDataManifiesto] = useState(undefined);
   const [errorManifiesto, setErrorManifiesto] = useState(false)

   const [state, setState] = useState({
      nave: '',
      fecha: '',
      aduana: '',
      manifiesto: '',
   })


   useEffect(() => {
      function validarValores() {
         if (state.aduana && state.aduana !== '' ||
            state.nave && state.nave !== '' ||
            state.manifiesto && state.manifiesto !== '' ||
            state.fecha && state.fecha !== '') {
            setNoGuardar(false)
            return true
         } else {
            setNoGuardar(true)
            return false
         }
      }

      validarValores()
   }, [state])


   // async function buscarManifiestos(nave) {
   //    if (nave) {
   //       const response = await clienteAxios.get(`/manifiestos${`?nave=${nave}`}`)
   //       if (response.status === 200) {
   //          setDataManifiesto(response.data?.naves)
   //          setOffManifiesto(false);
   //       }
   //    }
   // }


   function abrirModal() {
      setOpen(true)
   }


   function cerrarModal() {
      setOpen(false)
      setState({})
   }


   function handleChange(variable, value) {
      if (variable === 'nave' && value) {
         setState({ ...state, manifiesto: undefined });
         // buscarManifiestos(value)
      }

      if (variable === 'manifiesto' && value) {
         if (value.length < 6) {
            setErrorManifiesto(true)
         } else {
            setErrorManifiesto(false)
         }
      }

      setState({ ...state, [variable]: value })
   }


   async function actualizarDespachos() {
      const numerosDespachos = data.map(element => element.numero_despacho)

      const despachosModificar = {
         array_despachos: numerosDespachos,
         changes: { nave: state.nave, aduana: state.aduana, eta: state.fecha, manifiesto: state.manifiesto }
      }

      if (!noGuardar) {
         const res = await updateArrayDespachos(despachosModificar)
         if (res.status === 200) {
            fetchData()
         } else {
            timedSwal(
               'error',
               'ActualizaciÃ³n errÃ³nea',
               'OcurriÃ³ un problema al intentar actualizar los despachos seleccionados. Vuelva a intentarlo.'
            )
         }
      }
   }


   return (
      <>
         <Button sx={{ width: 260, mr: 1 }} variant='contained' onClick={abrirModal}>
            Editar Despachos <EditRounded fontSize="small" />
         </Button>
         <Modal open={open} onClose={cerrarModal}>
            <Box sx={style}>
               <Typography variant='h5' color='primary'>EdiciÃ³n de despachos</Typography>
               <Divider />
               <Typography fontSize={'12px'} >
                  Todos los despachos seleccionados se actualizaran con esta informaciÃ³n
               </Typography>
               <Typography fontSize={'12px'} sx={{ mb: 3 }}>
                  Cantidad de despachos a modificar: {data.length}
               </Typography>
               {/* Aduana */}
               <Autocomplete
                  options={aduanas ?? []}
                  getOptionLabel={(option) => option}
                  renderInput={(params) => <TextField {...params} focused label='Aduanas (opcional)' variant='outlined' size='small' />}
                  onChange={(_, newValue) => handleChange("aduana", newValue)}
               />

               {/* Nave */}
               <Autocomplete
                  sx={{ my: 2 }}
                  options={naves ?? []}
                  value={state.nave}
                  getOptionLabel={(option) => option}
                  renderInput={(params) => <TextField {...params} focused label="Nave (opcional)" variant="outlined" size="small" />}
                  onChange={(_, newValue) => handleChange("nave", newValue)}
               />

               {/* Manifiesto */}
               {/* <Autocomplete
                  options={dataManifiesto ?? ''}
                  value={state.manifiesto}
                  getOptionLabel={(option) => option}
                  renderInput={(params) => <TextField {...params} focused label='Manifiesto (opcional)' variant='outlined' size='small' />}
                  onChange={(_, newValue) => handleChange('manifiesto', newValue)}
                  disabled={offManifiesto}
               /> */}
               <TextField
                  focused
                  fullWidth
                  type="text"
                  size="small"
                  label={'Manifiesto (opcional)'}
                  color={errorManifiesto ? 'error' : 'primary'}
                  value={state.manifiesto}
                  onKeyPress={(e) => tipeoSoloNumero(e)}
                  onChange={(e) => handleChange('manifiesto', e.target.value.slice(0, 6))}
               />

               {/* Fecha */}
               <TextField
                  sx={{ my: 2 }}
                  type="date"
                  size="small"
                  fullWidth
                  label='ETA (opcional)'
                  focused
                  value={state.fecha}
                  onChange={(e) => handleChange('fecha', e.target.value)}
               />

               <Grid container direction={'row'} justifyContent={'space-evenly'} alignItems={'center'}>
                  <LightTooltipComponent
                     title={'Debe ingresar al menos 1 valor para continuar'}
                     children={
                        <Grid item>
                           <Button variant="outlined" onClick={actualizarDespachos} disabled={noGuardar}>
                              Guardar
                           </Button>
                        </Grid>
                     }
                  />
                  <Grid item>
                     <Button variant="outlined" color="error" onClick={cerrarModal} >
                        Cancelar
                     </Button>
                  </Grid>
               </Grid>
            </Box>
         </Modal>
      </>
   )
}

export default EditarDespachos

