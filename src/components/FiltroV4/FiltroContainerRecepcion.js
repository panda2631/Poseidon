import { useState } from "react";

//Material-ui
import { makeStyles } from '@/utils/makeStylesCompat';
import { Button, Grid, TextField, Typography } from "@mui/material";

//Custom hooks
import useFilter from '@/hooks/useFilter';

//Complementos
import { shadowContainer } from "../containerStyle";
import { getUsuarioLogeado } from '@/utils/getUsuarioLogeado';

const useStyles = makeStyles((theme) => ({
  root: {},
  grid: {
    [theme.breakpoints.down('sm')]: {
      maxWidth: '100%',
      margin: '0',
    },
  },
  input: {
    maxWidth: '180px',
    [theme.breakpoints.down('sm')]: {
      maxWidth: '80%'
    },
  },
  button: {
    [theme.breakpoints.down('sm')]: {
      width: '20%',
      display: 'none',
    },
    [theme.breakpoints.up('sm')]: {
      display: 'flex',
    },
  },
  buttonMobile: {
    [theme.breakpoints.down('xs')]: {
      display: 'flex',
    },
    [theme.breakpoints.up('sm')]: {
      display: 'none',
    },
    marginRight: 8,
  },
}));

export const FiltroContainerRecepcion = ({ name, params, setParams, paramsFilter, setParamsFilter }) => {
  const { _id: idUsuarioLogeado } = getUsuarioLogeado() || {};
  const classes = useStyles();

  // Inicializar fechas
  const [fechaInicial, setFechaInicial] = useState(() => {
    const fecha = new Date();
    fecha.setDate(fecha.getDate() - 7);
    return fecha.toISOString().split('T')[0];
  });

  const [fechaCierre, setFechaCierre] = useState(() => {
    const fecha = new Date();
    fecha.setDate(fecha.getDate() + 1);
    return fecha.toISOString().split('T')[0];
  });

  // Pasamos las fechas al hook
  const { buscarDespachoRecepcion, handleChangeBuscar, numeroDespacho, pressEnter } =
    useFilter(setParams, setParamsFilter, fechaInicial, setFechaInicial, fechaCierre, setFechaCierre);

  const buscarDespacho = () => {
    setParamsFilter((prevParams) => ({
      ...prevParams,
      fecha_inicial: fechaInicial,
      fecha_cierre: fechaCierre,
      numero_despacho: numeroDespacho,
    }));
    buscarDespachoRecepcion();
  };

  return (
    <Grid container sx={{ ...shadowContainer, padding: { xs: '12px', md: '24px' }, alignItems: 'center' }}>
      <Grid item sx={{ display: 'flex', alignItems: 'center', mr: 2 }}>
        <Typography fontSize={14}>Buscar por:</Typography>
      </Grid>

      <Grid item sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
        <TextField
          type='date'
          label='Fecha solicitud inicial'
          InputLabelProps={{ shrink: true }}
          size='small'
          value={fechaInicial}
          onChange={(event) => setFechaInicial(event.target.value)}
        />
        <TextField
          type='date'
          label='Fecha solicitud cierre'
          InputLabelProps={{ shrink: true }}
          size='small'
          value={fechaCierre}
          onChange={(event) => setFechaCierre(event.target.value)}
        />
        <TextField
          sx={{ marginRight: '8px' }}
          className={classes.input}
          id="outlined-despacho"
          type='number'
          label="Nro. Despacho"
          name='numero_despacho'
          onChange={handleChangeBuscar}
          size={'small'}
          onKeyDown={pressEnter}
          value={numeroDespacho}
          variant="outlined"
        />
        <Button className={classes.button} variant="contained" onClick={buscarDespacho}>
          BUSCAR
        </Button>
      </Grid>
    </Grid>
  );
};


