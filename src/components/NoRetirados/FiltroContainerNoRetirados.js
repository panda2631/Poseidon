'use client';
import tenant from '@/tenants';
import { useState, useEffect } from 'react';
import { IconButton, Grid, TextField, Tooltip, Button, Typography } from '@mui/material';
import { makeStyles } from '@/utils/makeStylesCompat';
import FilterListIcon from '@mui/icons-material/FilterList';
import { MenuFilter } from './MenuFilter';
import useFilter from '@/hooks/useFilter';
import { shadowContainer } from '../containerStyle';

const useStyles = makeStyles((theme) => ({ root: {}, grid: { maxWidth: '100%', margin: '0' }, input: { maxWidth: '180px' }, button: {} }));

export const FiltroContainerNoRetirados = ({ name, perfil, initialParams, params, setParams, paramsFilter, setParamsFilter, fetchData }) => {
  const classes = useStyles();
  const [isOpen, setIsOpen] = useState(false);
  const [isActived, setIsActived] = useState(false);
  const { buscarDespacho, handleChangeBuscar, numeroDespacho, pressEnter, handleChangeFiltro } = useFilter(setParams, setParamsFilter);
  const handleChangeFiltroReset = () => { setParams(initialParams); setParamsFilter({}); setIsActived(false); };
  return (
    <>
      {isActived && <Typography sx={{ fontSize: '13px', fontWeight: 500, paddingTop: '0.5rem', paddingRight: '0.5rem' }} color='text.primary'>Actualmente filtrado</Typography>}
      <Button sx={{ marginRight: 1 }} variant="outlined" onClick={() => handleChangeFiltroReset()}>Limpiar</Button>
      <Button sx={{ ...(isActived && { bgcolor: tenant.palette.secondary.main, boxShadow: '0 0 10px ' + tenant.palette.secondary.main }) }} endIcon={<FilterListIcon />} variant='contained' onClick={() => setIsOpen(true)}>Filtros</Button>
      <MenuFilter isOpen={isOpen} setIsOpen={setIsOpen} handleChangeBuscar={handleChangeBuscar} params={params} setParams={setParams} paramsFilter={paramsFilter} setParamsFilter={setParamsFilter} handleChangeFiltro={handleChangeFiltro} initialParams={initialParams} setIsActived={setIsActived} perfil={perfil} />
    </>
  );
};
