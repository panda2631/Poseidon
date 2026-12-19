
//React
import { useState } from 'react'

//Material-ui
import { Grid, Typography, TextField, RadioGroup, FormControlLabel, Radio, Button } from '@mui/material'
import { useEffect } from 'react'
import clienteAxios from '@/config/axios'
import clienteAxiosCloud from '@/config/axiosCloud';
import { Autocomplete } from '@mui/material'


const BuscarPor = ({ setState, state }) => {
   const [buscarPor, setBuscarPor] = useState('Nro. Despacho')
   const [fechaInicial, setFechaInicial] = useState('')
   const [fechaCierre, setFechaCierre] = useState('')
   const [buscarNumero, setBuscarNumero] = useState(undefined);
   const [proveedores, setProveedores] = useState([])


   function handleChangeOpcionesBuscar(valor) {
      if (valor) setBuscarPor(valor)
   }

   useEffect(() => {

      async function getInfoPagarA() {
         const responsePago = await clienteAxiosCloud.get('/beneficiario');
         if (responsePago.status === 200) {
            const opcionesHabilitadas = responsePago.data.filter(el => (el.status && el.habilitado))
            if (opcionesHabilitadas)
               setProveedores(opcionesHabilitadas)
         }
      }
      getInfoPagarA()
   }, [])

   const handleBuscarDespacho = () => {
      setState({
         ...state,
         considerar_inscritos: false,
         considerar_pagados: false,
         considerar_pendientes: false,
         considerar_procesando: false,
         considerar_todos: true,
         dirigidoA: '',
         estado: '',
         habilitado: true,
         skip: 0,
         numero_despacho: buscarPor === 'Nro. Despacho' ? buscarNumero : '',
         num_comp_egreso: buscarPor === 'Nro. Egreso' ? buscarNumero : '',
         num_factura: buscarPor === 'Nro. Factura' ? buscarNumero : '',
         monto_total: buscarPor === 'Monto Total' ? parseInt(buscarNumero) : '',
         proveedor: buscarPor === 'Proveedor' ? buscarNumero : '',
         fecha_solicitud_desde: fechaInicial,
         fecha_solicitud_hasta: fechaCierre
      });
   };


   const handleChangeBuscar = (name, value) => {
      if (name === 'buscarNumero' && value.length < 1) {
         setState(oldState => ({
            ...oldState,
            considerar_inscritos: false,
            considerar_pagados: false,
            considerar_pendientes: false,
            considerar_procesando: false,
            considerar_todos: true,
            dirigidoA: '',
            estado: '',
            habilitado: true,
            numero_despacho: '',
            num_comp_egreso: '',
            num_factura: '',
            monto_total: '',
            proveedor: '',
            paginaActual: 0,
            skip: 0,
         }));
         setBuscarNumero(undefined);
      } else if (name === 'buscarNumero' && value.length > 0) {
         setBuscarNumero(value);
      } else {
         setState(oldState => ({
            ...oldState,
            [name]: value,
            considerar_inscritos: false,
            considerar_pagados: false,
            considerar_pendientes: false,
            considerar_procesando: false,
            considerar_todos: true,
            dirigidoA: '',
            estado: '',
            habilitado: true,
            skip: 0,
         }));
      }
   };

   const handleChangeProveedor = (value) => {
      setState(oldState => ({
         ...oldState,
         provSelect: value?.nombre ? value : null,
         proveedor: value?.nombre ? value.nombre : ''
      }));
      setBuscarNumero(value?.nombre ? value.nombre : '');
   }

   const pressEnter = event => {
      if (event.keyCode === 13) handleBuscarDespacho();
   };


   return (
      <Grid container>
         <Grid item xs={12} sm={2} md='auto' display='flex' justifyContent='center' alignItems='center'>
            <Typography fontSize={14}>Buscar por:</Typography>
         </Grid>

         <Grid item xs={12} sm={5} md='auto' textAlign='center' pl={1} py={{ xs: 1, sm: 0 }}>
            <TextField
               type='date'
               label='Fecha solicitud inicial'
               InputLabelProps={{ shrink: true }}
               size={'small'}
               onChange={(event) => setFechaInicial(event.target.value)}
            />
         </Grid>
         <Grid item xs={12} sm={5} md='auto' pl={1} textAlign='center'>
            <TextField
               type='date'
               label='Fecha solicitud cierre'
               InputLabelProps={{ shrink: true }}
               size={'small'}
               onChange={(event) => setFechaCierre(event.target.value)}
            />
         </Grid>
         <Grid item xs={12} md={6} lg={7} xl={9} pl={{ xs: 0, md: 2 }} mt={{ xs: 2, md: 0 }}>
            <Grid container>
               <Grid item xs={12} md={7} lg={8} >
                  <RadioGroup
                     row
                     aria-labelledby="row-radio-buttons-group-label"
                     name="row-radio-buttons-buscar"
                     onChange={(event) => handleChangeOpcionesBuscar(event.target.value)}
                     sx={{
                        display: 'flex',
                        justifyContent: { xs: 'center', md: 'right' },
                        alignItems: 'center'
                     }}
                  >
                     <FormControlLabel value='Nro. Despacho' control={<Radio checked={buscarPor === 'Nro. Despacho'} />} label='Nro. Despacho' />
                     <FormControlLabel value="Nro. Egreso" control={<Radio />} label="Nro. Egreso" />
                     <FormControlLabel value="Nro. Factura" control={<Radio />} label="Nro. Factura" />
                     <FormControlLabel value="Monto Total" control={<Radio />} label="Monto Total" />
                     <FormControlLabel value="Proveedor" control={<Radio />} label="Proveedor" />
                  </RadioGroup>
               </Grid>
               <Grid item xs={12} md={3} lg={2}>
                  {buscarPor === 'Proveedor' ?
                     <Autocomplete
                        onKeyDown={pressEnter}
                        id='proveedorInput'
                        options={proveedores ?? []}
                        renderOption={(props, option) => {
                           return (
                              <li {...props} key={option._id}>{`${option.nombre} // ${option.alias}`}</li>
                           )
                        }}
                        value={state.provSelect}
                        onChange={(_, value) => handleChangeProveedor(value)}
                        onInputChange={(_, value) =>
                           setState({...state, provSelect: value})
                        }
                        getOptionLabel={option =>
                           `${option.nombre} // ${option.alias}`
                        }
                        renderInput={params => (
                           <TextField
                              {...params}
                              variant='outlined'
                              color='success'
                              size='small'
                              label='Seleccionar'
                           />
                        )}
                     />
                     :
                     <TextField
                        sx={{ width: { xs: '100%', md: 200 } }}
                        variant='outlined'
                        size={'small'}
                        label={buscarPor}
                        value={buscarNumero}
                        onKeyDown={pressEnter}
                        onChange={e => handleChangeBuscar('buscarNumero', e.target.value)}
                     />
                  }
               </Grid>
               <Grid item xs={12} md={'auto'}>
                  <Button
                     variant='contained'
                     sx={{ height: 40, ml: 1 }}
                     onClick={handleBuscarDespacho}
                  >
                     Buscar
                  </Button>
               </Grid>
            </Grid>
         </Grid>
      </Grid>
   )
}

export default BuscarPor
