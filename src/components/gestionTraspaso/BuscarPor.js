
//React
import { useState } from 'react'

//Material-ui
import { Grid, Typography, TextField, RadioGroup, FormControlLabel, Radio, Button } from '@mui/material'
import { useEffect } from 'react';
import clienteAxios from '@/config/axios';
import clienteAxiosCloud from '@/config/axiosCloud';
import { Autocomplete } from '@mui/material';
import { createFilterOptions } from '@mui/material/Autocomplete';

const filterOptions = createFilterOptions({
  // matchFrom: 'start',
  stringify: ({ nombre , rut, alias }) => `${nombre} // ${alias} // ${rut}`,
});

const BuscarPorTraspaso = ({ setState, state }) => {
   const [buscarPor, setBuscarPor] = useState('Nro. Despacho')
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
         pendientes: false,
         considerar_procesando: false,
         considerar_todos: true,
         dirigidoA: '',
         estado: '',
         habilitado: true,
         skip: 0,
         despacho: buscarPor === 'Nro. Despacho' ? buscarNumero : '',
         traspaso: buscarPor === 'Nro. Traspaso' ? buscarNumero : '',
         factura: buscarPor === 'Nro. Factura' ? buscarNumero : '',
         monto: buscarPor === 'Monto Total' ? parseInt(buscarNumero) : '',
         proveedor: buscarPor === 'Proveedor' ? buscarNumero : ''
      });
   };


   const handleChangeBuscar = (name, value) => {
      if (name === 'buscarNumero' && value.length < 1) {
         setState(oldState => ({
            ...oldState,
            considerar_inscritos: false,
            considerar_pagados: false,
            pendientes: false,
            considerar_procesando: false,
            considerar_todos: true,
            dirigidoA: '',
            estado: '',
            habilitado: true,
            despacho: '',
            traspaso: '',
            factura: '',
            monto: '',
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
            pendientes: false,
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
      <Grid item xs={12} md={7} pl={{ xs: 0, md: 2 }} mt={{ xs: 2, md: 0 }}>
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
                  <FormControlLabel value="Nro. Traspaso" control={<Radio />} label="Nro. Traspaso" />
                  <FormControlLabel value="Nro. Factura" control={<Radio />} label="Nro. Factura" />
                  <FormControlLabel value="Monto Total" control={<Radio />} label="Monto Total" />
                  <FormControlLabel value="Proveedor" control={<Radio />} label="Proveedor" />
               </RadioGroup>
            </Grid>
            <Grid item xs={12} md={4} lg={3}>
               {buscarPor === 'Proveedor' ?
                  <Autocomplete
                     onKeyDown={pressEnter}
                     id='proveedorInput'
                     options={proveedores ?? []}
                     filterOptions={filterOptions}
                     renderOption={(props, option) => {
                        return (
                           <li {...props} key={option._id}>{`${option.nombre} // ${option.alias} // ${option.rut}`}</li>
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
            <Grid item xs={12} md={2} lg={1}>
               <Button
                  variant='contained'
                  sx={{ height: 40, ml: 1 }}
                  onClick={handleBuscarDespacho}
               >
                  Buscar
               </Button>
            </Grid>
         </Grid>
      </Grid >
   )
}

export default BuscarPorTraspaso
