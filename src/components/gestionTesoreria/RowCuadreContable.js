import { useState, useEffect } from 'react';
import { Grid, IconButton, MenuItem, TextField, Autocomplete } from '@mui/material'
import { addCommas, removeNonNumeric } from '../../utils/validaciones'
import { tipeoSoloNumero } from '@/utils/validaciones';
import { formatearFechaConGuionYYYYMMDD } from '../GenericActions';
import { cuentasContables } from './dataComplementaria';

import DeleteRounded from '@mui/icons-material/DeleteRounded'
import clienteAxios from '@/config/axios';
import { cuadreContable } from '@/utils/headers';


const RowCuadreContable = ({ cuadreContable, index, cuadresContables, setCuadresContables }) => {
  const tipoValor = ['Debe', 'Haber']

  const cuentaContable = cuentasContables.find((item) => item.num_cuenta === cuadreContable.num_cuenta) ?? null;

  const [state, setState] = useState({
    num_cuenta: cuentaContable ? cuentaContable.num_cuenta : cuadreContable.num_cuenta,
    cuenta: cuentaContable ? cuentaContable.cuenta : cuadreContable.cuenta,
    cuentaObj: cuentaContable,
    cuentaStr: cuentaContable ? cuentaContable.cuenta : cuadreContable.cuenta,
    valor: cuadreContable.valor
    // fecha: cuadreContable.fecha,
    // tipo_solicitud: cuadreContable.tipo_solicitud
  })
  const [loadingCuenta, setLoadingCuenta] = useState(false)
  const [errorNroCuenta, setErrorNroCuenta] = useState(false)

  useEffect(() => {
    //Hace focus al numero de cuenta cada vez que se aÃ±ade una fila nueva
    const el = document.getElementById(`nroCuenta${index}`)
    el.focus()
  }, [])


  function handleChange(variable, value) {

    if (variable === 'cuenta') {
      let estado = {...state}
      estado.num_cuenta = value ? value.num_cuenta : '';
      estado.cuentaObj = value;
      estado.cuenta = value ? value.cuenta : '';
      estado.cuentaStr = value ? value.cuenta : '';
      const newArray = [...cuadresContables];
      newArray[index] = estado;
      setState(estado);
      setCuadresContables(newArray);
    } else if (variable === 'cuentaStr') {
      let estado = {...state}
      estado.cuentaStr = value ?? '';
      const newArray = [...cuadresContables];
      newArray[index] = estado;
      setState(estado);
      setCuadresContables(newArray);
    } else {
      let estado = {...state}
      estado[variable] = value;
      const newArray = [...cuadresContables];
      newArray[index] = estado;
      setState(estado);
      setCuadresContables(newArray);
    }
  }


  function borrarFila() {
    if (cuadresContables.length === 1) {
      setCuadresContables([]);
    } else {
      const newArray = [...cuadresContables];
      newArray.splice(index, 1);
      setCuadresContables(newArray);
    }
  }


  async function buscarCuenta() {
    let obj = cuentasContables.find((item) => item.num_cuenta === state.num_cuenta);
    handleChange('cuenta', obj);
    // setLoadingCuenta(true)
    // const res = await clienteAxios.post('/cuenta_mayor/busqueda_cuenta_mayor', { 'num_cuenta': state.num_cuenta })

    // if (res.status === 200) {
    //   const nombreCuenta = res.data.cuenta
    //   if (nombreCuenta === '') {
    //     setLoadingCuenta(false)
    //     handleChange('cuenta', 'Nro Cuenta ErrÃ³neo')
    //     setErrorNroCuenta(true)
    //   } else {
    //     setLoadingCuenta(false)
    //     handleChange('cuenta', nombreCuenta)
    //     setErrorNroCuenta(false)
    //   }
    // } else {
    //   handleChange('cuenta', 'ERROR')
    //   setLoadingCuenta(false)
    // }
  }


  function handleEnter(event, idInput, buscarNombreCuenta = false) {
    if (event.key.toLowerCase() === 'enter') {
      if (buscarNombreCuenta) {
        buscarCuenta()
      }

      const el = document.getElementById(idInput)
      el.focus()
    }
  }


  return (
    <Grid container direction={'row'} justifyContent={'flex-start'} alignItems={'center'} spacing={1} sx={{ mt: 1 }} >
      <Grid item >
        <TextField
          id={`nroCuenta${index}`}
          type="text"
          size="small"
          label='Nro Cuenta'
          InputLabelProps={{ shrink: true }}
          color={errorNroCuenta ? 'error' : ''}
          focused={errorNroCuenta}
          value={state.num_cuenta}
          onKeyPress={(e) => tipeoSoloNumero(e)}
          onKeyDown={(e) => handleEnter(e, `valor${index}`, true)}
          onChange={(e) => handleChange('num_cuenta', e.target.value)}
        />
      </Grid>
      <Grid item>
        {/* <TextField
          id={`cuenta${index}`}
          type="text"
          size="small"
          label='Cuenta'
          placeholder={loadingCuenta && 'Buscando...'}
          value={state.cuenta}
          InputLabelProps={{ shrink: true }}
        /> */}        
        <Autocomplete
          id={`cuenta${index}`}
          options={cuentasContables ?? []}
          getOptionLabel={option => `${option.cuenta}`}
          // value={state.cuenta}
          renderOption={(props, option) => {
            return (
              <li {...props} key={option.id}>{option.cuenta}</li>
            )
          }}
          disableClearable
          value={state.cuentaObj}
          inputValue={state.cuentaStr}
          renderInput={params => (
            <TextField
              {...params}
              label='Cuenta'
              variant='outlined'
              size='small'
              sx={{ width: '300px' }}
            />
          )}
          onChange={(_, value) => handleChange('cuenta', value)}  
          onInputChange={(_, value) => handleChange('cuentaStr', value)}
        />
      </Grid>
      <Grid item>
        <TextField
          id={`valor${index}`}
          type="text"
          size="small"
          label='Valor'
          InputLabelProps={{ shrink: true }}
          value={addCommas(removeNonNumeric(state.valor))}
          onChange={(e) => handleChange('valor', e.target.value)}
        />
      </Grid>
      {/* <Grid item>
        <Autocomplete
          id={`tipo_solicitud${index}`}
          options={tipoSolicitud ?? ''}
          getOptionLabel={option => option}
          value={state.cod_factura}
          renderInput={params => (
            <TextField
              {...params}
              label='Concepto'
              InputLabelProps={{ shrink: true }}
              variant='outlined'
              size='small'
              sx={{ width: '200px' }}
            />
          )}
          onChange={(e) => handleChange('tipo_solicitud', e.target.value)}
          onKeyDown={(e) => handleEnter(e, `fecha${index}`)}
        />
      </Grid> */}
      {/* <Grid item>
        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <DatePicker
            inputFormat='DD-MM-YYYY'
            value={state.fecha ? dayjs(state.fecha)  : ''}
            onChange={(e) => handleChange('fecha', e)}
            slotProps={{ textField: { size: 'small' } }}
            renderInput={(params) =>
              <TextField
                {...params}
                id={`fecha${index}`}
                size='small' 
                label='Fecha'
                // InputLabelProps={{ shrink: true }}
                sx={{ width: '200px' }}
              />
            }
          />
        </LocalizationProvider>
      </Grid> */}
      <Grid item >
        <IconButton onClick={borrarFila} color='error' children={<DeleteRounded />} />
      </Grid>
    </Grid>
  )
}

export default RowCuadreContable


