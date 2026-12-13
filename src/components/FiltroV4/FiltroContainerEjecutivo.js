//React
import { useState } from "react";

//Material-ui
import { makeStyles } from '@/utils/makeStylesCompat';
import { Button, Grid, TextField, Checkbox, Typography } from "@mui/material"

//Custom hooks
import useFilter from '@/hooks/useFilter';

//Complementos
import { shadowContainer } from "../containerStyle"

const useStyles = makeStyles((theme) => ({
  root: {
  },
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


export const FiltroContainerEjecutivo = ({ name, params, setParams, paramsFilter, setParamsFilter}) => {

  const classes = useStyles();

  const { buscarDespacho, handleChangeBuscar, numeroDespacho, pressEnter } = useFilter(setParams, setParamsFilter);

  return (
    <Grid container sx={{ ...shadowContainer, padding: {xs: '12px', md:'24px'}, justifyContent: 'space-between' }}>

      <Grid item xs={8} sm={6} md='auto' sx={{ display: 'flex' }} className={classes.grid}>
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

        <Button
          className={classes.button}
          variant="contained"
          onClick={() => buscarDespacho()}
        >
          BUSCAR
        </Button>

      </Grid>
    </Grid>
  )
}

