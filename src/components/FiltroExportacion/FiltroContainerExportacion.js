"use client";

//React
import { useState } from 'react';

//Material-ui
import { makeStyles } from '@/utils/makeStylesCompat';
import { Button, Grid, TextField, Checkbox, Typography } from '@mui/material'
import SearchIcon from '@mui/icons-material/Search';
import FilterListIcon from '@mui/icons-material/FilterList';

import Divider from '@mui/material/Divider';

//Custom hooks
import useFilter from '@/hooks/useFilter';

//Componentes
import { MenuFilter } from './MenuFilter';

//Complementos
import { shadowContainer } from '../containerStyle'
import { getUsuarioLogeado } from '@/utils/getUsuarioLogeado';

import TokenValidator from '../TokenValidator'; // Importa TokenValidator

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


export const FiltroContainerExportacion = ({ name, params, setParams, paramsFilter, setParamsFilter}) => {
  const { _id: idUsuarioLogeado } = (typeof getUsuarioLogeado === 'function' ? getUsuarioLogeado() : getUsuarioLogeado) || {}

  const classes = useStyles();

  const [isOpen, setIsOpen] = useState(false);

  const [isActived, setIsActived] = useState(false);

  const { buscarDespacho, handleChangeBuscar, numeroDespacho, pressEnter, handleChangeFiltro } = useFilter(setParams, setParamsFilter);

  // modal filtro reset
  const handleChangeFiltroReset = () => {
    setParamsFilter({});
    setParams({
      calendario: false,
      considerar: [],
      limit: 50,
      numero_despacho: undefined,
      skip: 0,
      sort_eta: -1,
      id_usuario: idUsuarioLogeado
    });
    setIsActived(false);
  }

  return (
    <>

    <TokenValidator/>
    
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

      {/* <Grid item xs={4} sm={6} md='auto' sx={{ display: 'flex', justifyContent: 'flex-end' }} className={classes.root}>
        <Button
          sx={{ marginRight: 1, display: {xs: 'none', sm: 'none', md: 'flex'} }}
          variant="outlined"
          onClick={() => handleChangeFiltroReset()}
        >
          Limpiar
        </Button>
        <Button
          sx={{ ...(isActived && { bgcolor: '#00AB75', boxShadow: '0 0 10px #00AB55' }), display: {xs: 'none', sm: 'flex'} }}
          endIcon={<FilterListIcon />}
          variant="contained"
          onClick={() => setIsOpen(true)}
        >
          Filtros
        </Button>
        <Button
          className={classes.buttonMobile}
          variant="contained"
          onClick={() => buscarDespacho()}
        >
         <SearchIcon/>
        </Button>
        <Button
          sx={{ ...(isActived && { bgcolor: '#00AB75', boxShadow: '0 0 10px #00AB55' }), display: {xs: 'flex', sm: 'none'}}}
          variant="contained"
          onClick={() => setIsOpen(true)}
        >
          <FilterListIcon />
        </Button>
      */}
        {/* filters */} {/*
        <MenuFilter
          isOpen={isOpen}
          setIsOpen={setIsOpen}
          handleChangeBuscar={handleChangeBuscar}
          params={params}
          setParams={setParams}
          paramsFilter={paramsFilter}
          setParamsFilter={setParamsFilter}
          handleChangeFiltro={handleChangeFiltro}
          setIsActived={setIsActived}
          idUsuarioLogeado={idUsuarioLogeado}
        /> 
      </Grid>*/}
    </Grid>
    </>
  )
}



