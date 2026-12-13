import tenant from '@/tenants';

import { useEffect, useState } from "react";

//Material-ui
import { makeStyles } from '@/utils/makeStylesCompat';
import { Autocomplete, Button, Chip, Drawer, SwipeableDrawer, Grid, Hidden, TextField, Typography } from "@mui/material"
import CheckIcon from '@mui/icons-material/Check';

//Custom hooks
import useGetFilterData from '@/hooks/api/home/useGetFilterData';

//Complementos
import Swal from "sweetalert2";
import Scrollbars from "../Scrollbars";

const DRAWER_WIDTH = 450;
const useStyles = makeStyles((theme) => {
  return {
    drawerPaper: {
      width: DRAWER_WIDTH,
      background: theme.palette.background.default
    },
    drawerPaperMobile: {
      background: theme.palette.background.default
    },
  }
});

export const MenuFilter = ({ isOpen, setIsOpen, setParams, paramsFilter, setParamsFilter, handleChangeFiltro, setIsActived, idUsuarioLogeado }) => {

  const classes = useStyles();

  const [offManifiesto, setOffManifiesto] = useState(true);

  const { operaciones, clientes, clientesAsociados, aduanas, naves, manifiestos, ejecutivos, pedidores, getManifiestoByNave, considerar, urgencia, pago, din } = useGetFilterData(idUsuarioLogeado);

  let uniqueClientesAsociados = clientesAsociados.filter((item, i, ar) => ar.indexOf(item) === i)

  // update manifiesto
  const handleChangeFilterAduana = () => {
    if (paramsFilter?.nave !== '') {
      getManifiestoByNave(paramsFilter?.nave);
    }
  }

  useEffect(() => {
    handleChangeFilterAduana();

    if (paramsFilter?.nave?.length === 0) {
      setParamsFilter((paramsFilter) => ({
        ...paramsFilter,
        manifiesto: []
      }))
      setOffManifiesto(true);
    }

  }, [paramsFilter.nave]);

  // manifiesto activated
  useEffect(() => {
    if (manifiestos.length > 0) {
      setOffManifiesto(false);
    }
  }, [manifiestos]);

  // set filter
  const handleChangeParams = () => {

    const initialState = {
      calendario: false,
      considerar: [],
      nave: [],
      aduana: [],
      limit: 50,
      numero_despacho: undefined,
      skip: 0,
      sort_eta: -1,
      id_usuario: idUsuarioLogeado
    }

    if (Object.keys(paramsFilter).length !== 0) {
      const setNewFilter = Object.assign(initialState, paramsFilter);
      setParams(setNewFilter);
      setIsActived(true);
      setIsOpen(false);
      return
    }
    Swal.fire({ title: "Error", icon: "info", text: "Debes seleccionar al menos un filtro.", closeOnClickOutside: false, closeOnEsc: false, showCancelButton: false, showConfirmButton: false, buttons: false })

  }

  // clean
  const handleChangeLimpiarParamsFilter = () => {
    setParamsFilter({});
  }

  const filterOptions = (options, state) => {
    let newOptions = [];
    newOptions = options.filter(name => {
      if (
        name
          .replace(",", "")
          .toLowerCase()
          .includes(state.inputValue.toLowerCase())
      )
        return name
    });

    return newOptions;
  };

  return (
    <nav className={classes.drawer}>
      <Hidden>
        <Drawer
          anchor="right"
          open={isOpen}
          variant="temporary"
          onClose={() => setIsOpen(false)}
          sx={{ zIndex: 1100, display: {xs: 'none', md: 'flex'}}}
          classes={{ paper: classes.drawerPaper }}
        >
          <Scrollbars>

            <Grid container justifyContent={'space-between'} sx={{ p: '100px 24px' }}>

              <Grid item xs={12} mb={3} sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography
                  sx={{ color: tenant.palette.primary.main, fontWeight: 'bold' }}
                  variant="h4"
                >Filtros
                </Typography>

                <Button onClick={handleChangeLimpiarParamsFilter} variant="outlined">
                  Limpiar
                </Button>
              </Grid>

              {/* FECHA RECEPCION DESDE */}
              <Grid item xs='auto' mb={2}>
                <TextField
                  sx={{ minWidth: '190px' }}
                  size='small'
                  id='start'
                  label='Fecha creaciÃ³n desde'
                  type="date"
                  InputLabelProps={{
                    shrink: true,
                  }}
                  value={paramsFilter?.fecha_recepcion_desde}
                  onChange={(e) => handleChangeFiltro('fecha_recepcion_desde', e.target.value)}
                />
              </Grid>

              {/* FECHA RECEPCION HASTA */}
              <Grid item xs='auto' mb={2}>
                <TextField
                  sx={{ minWidth: '190px' }}
                  size='small'
                  id='end'
                  label='Fecha creaciÃ³n hasta'
                  type="date"
                  InputLabelProps={{
                    shrink: true,
                  }}
                  value={paramsFilter?.fecha_recepcion_hasta}
                  onChange={(e) => handleChangeFiltro('fecha_recepcion_hasta', e.target.value)}
                />
              </Grid>

              {/* CONSIDERAR */}
              <Grid item xs='auto' mb={2}>
                <Autocomplete
                  value={paramsFilter?.considerar}
                  getOptionLabel={(option) => option}
                  options={considerar}
                  size="small"
                  sx={{ minWidth: '190px' }}
                  renderInput={(paramsFilter) => <TextField {...paramsFilter} label="Considerar" variant="outlined" />}
                  onChange={(event, newValue) => handleChangeFiltro("considerar", newValue)}
                />
              </Grid>

              {/* URGENCIA */}
              <Grid item xs='auto' mb={2}>
                <Autocomplete
                  value={paramsFilter?.urgencia}
                  getOptionLabel={(option) => option}
                  options={urgencia}
                  size="small"
                  sx={{ minWidth: '190px' }}
                  renderInput={(paramsFilter) => <TextField {...paramsFilter} label="Estado" variant="outlined" />}
                  onChange={(event, newValue) => handleChangeFiltro("urgencia", newValue)}
                />
              </Grid>

              {/* CONSIDERAR PAGO */}
              <Grid item xs='auto' mb={2}>
                <Autocomplete
                  value={paramsFilter?.pago}
                  getOptionLabel={(option) => option}
                  options={pago}
                  size="small"
                  sx={{ minWidth: '190px' }}
                  renderInput={(paramsFilter) => <TextField {...paramsFilter} label="Pago" variant="outlined" />}
                  onChange={(event, newValue) => handleChangeFiltro("pago", newValue)}
                />
              </Grid>

              {/* CONSIDERAR DIN */}
              <Grid item xs='auto' mb={2}>
                <Autocomplete
                  value={paramsFilter?.din}
                  getOptionLabel={(option) => option}
                  options={din}
                  size="small"
                  sx={{ minWidth: '190px' }}
                  renderInput={(paramsFilter) => <TextField {...paramsFilter} label="DIN" variant="outlined" />}
                  onChange={(event, newValue) => handleChangeFiltro("din", newValue)}
                />
              </Grid>

              {/* TIPO OPERACION */}
              <Grid item xs={12} mb={2}>
                <Autocomplete
                  value={paramsFilter?.tipo_operacion}
                  getOptionLabel={(option) => option}
                  options={operaciones}
                  size='small'
                  sx={{ minWidth: '240px' }}
                  renderInput={(params) => <TextField {...params} label="OperaciÃ³n" variant="outlined" />}
                  onChange={(event, newValue) => handleChangeFiltro('tipo_operacion', newValue)}
                />
              </Grid>

              {/* CLIENTE */}
              <Grid item xs={12} mb={2}>
                <Autocomplete
                  value={paramsFilter?.nombre_cliente?.toString() }
                  getOptionLabel={(option) => option}
                  options={uniqueClientesAsociados}
                  size='small'
                  sx={{ minWidth: '240px' }}
                  renderInput={(paramsFilter) => <TextField {...paramsFilter} label="Clientes" variant="outlined" />}
                  onChange={(event, newValue) => handleChangeFiltro("nombre_cliente", newValue)}
                />
              </Grid>

              <Grid item xs={12} mb={2} sx={{ display: 'flex', gap: 1, justifyContent: 'space-between' }}>
                {/* NAVE */}
                <Autocomplete
                  value={paramsFilter?.nave}
                  getOptionLabel={(option) => option}
                  options={naves}
                  size='small'
                  sx={{ width: '240px' }}
                  renderInput={(paramsFilter) => <TextField {...paramsFilter} label="Nave" variant="outlined" />}
                  onChange={(event, newValue) => handleChangeFiltro("nave", newValue)}
                />
                {/* MANIFIESTO */}
                <Autocomplete
                  value={paramsFilter?.manifiesto}
                  getOptionLabel={(option) => option}
                  options={manifiestos}
                  size='small'
                  sx={{ width: '160px' }}
                  renderInput={(paramsFilter) => <TextField {...paramsFilter} label='Manifiesto' variant='outlined' />}
                  onChange={(event, newValue) => handleChangeFiltro("manifiesto", newValue)}
                  disabled={offManifiesto}
                />
              </Grid>

              <Grid item xs={12} mb={2}>
                {/* ADUANA */}
                <Autocomplete
                  value={paramsFilter?.aduana}
                  getOptionLabel={(option) => option}
                  options={aduanas}
                  size='small'
                  sx={{ minWidth: '240px' }}
                  renderTags={(value, getTagProps) =>
                    value.map((option, index) => (
                      <Chip
                        key={option}
                        variant="outlined"
                        size="small"
                        label={option}
                        {...getTagProps({ index })} />
                    ))
                  }
                  renderInput={(paramsFilter) => <TextField {...paramsFilter} label='Aduanas' variant='outlined' />}
                  onChange={(event, newValue) => handleChangeFiltro("aduana", newValue)}
                />
              </Grid>

              <Grid item xs={12} mb={2}>
                {/* EJECUTIVO */}
                <Autocomplete
                  value={paramsFilter?.ejecutivo}
                  getOptionLabel={(option) => option}
                  options={ejecutivos}
                  size="small"
                  sx={{ minWidth: '240px' }}
                  renderInput={(paramsFilter) => <TextField {...paramsFilter} label="Ejecutivo" variant="outlined" />}
                  onChange={(event, newValue) => handleChangeFiltro("ejecutivo", newValue)}
                />
              </Grid>

              <Grid item xs={12} mb={2}>
                {/* PEDIDOR */}
                <Autocomplete
                  value={paramsFilter?.pedidor}
                  getOptionLabel={(option) => option}
                  options={pedidores}
                  size="small"
                  sx={{ minWidth: '240px' }}
                  renderInput={(paramsFilter) => <TextField {...paramsFilter} label="Pedidor" variant="outlined" />}
                  onChange={(event, newValue) => handleChangeFiltro("pedidor", newValue)}
                />
              </Grid>

              <Grid item xs={12} sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end', mt: 2 }}>
                <Button
                  onClick={() => setIsOpen(false)}
                  variant="outlined"
                >
                  Cerrar
                </Button>
                <Button
                  onClick={() => handleChangeParams()}
                  endIcon={<CheckIcon />}
                  variant="contained"
                >
                  Aplicar
                </Button>

              </Grid>

            </Grid>

          </Scrollbars>

        </Drawer>

        <SwipeableDrawer
             anchor={'bottom'}
             open={isOpen}
             variant="temporary"
             onClose={() => setIsOpen(false)}
             sx={{display: {xs: 'flex', md: 'none'}}}
             classes={{ paper: classes.drawerPaperMobile }}
           >

            <Grid container justifyContent={'space-between'} sx={{ p: 1 }}>

              <Grid item xs={12} mr={1} ml={1} mb={2} mt={3} sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography
                  sx={{ color: tenant.palette.primary.main, fontWeight: 'bold' }}
                  variant="h4"
                >Filtros
                </Typography>

                <Button onClick={handleChangeLimpiarParamsFilter} variant="outlined">
                  Limpiar
                </Button>
              </Grid>

              {/* FECHA RECEPCION DESDE */}
              <Grid item xs={6} mb={2}>
                <TextField
                  size='small'
                  id='start'
                  label='Fecha creaciÃ³n desde'
                  type="date"
                  InputLabelProps={{
                    shrink: true,
                  }}
                  value={paramsFilter?.fecha_recepcion_desde?.toString() ?? ''}
                  onChange={(e) => handleChangeFiltro('fecha_recepcion_desde', e.target.value)}
                />
              </Grid>

              {/* FECHA RECEPCION HASTA */}
              <Grid item xs={6} mb={2}>
                <TextField
                  size='small'
                  id='end'
                  label='Fecha creaciÃ³n hasta'
                  type="date"
                  InputLabelProps={{
                    shrink: true,
                  }}
                  value={paramsFilter?.fecha_recepcion_hasta?.toString() ?? ''}
                  onChange={(e) => handleChangeFiltro('fecha_recepcion_hasta', e.target.value)}
                />
              </Grid>

              {/* CONSIDERAR */}
              <Grid item xs={6} mb={2}>
                <Autocomplete
                  value={paramsFilter?.considerar}
                  getOptionLabel={(option) => option}
                  options={considerar}
                  size="small"
                  renderInput={(paramsFilter) => <TextField {...paramsFilter} label="Considerar" variant="outlined" />}
                  onChange={(event, newValue) => handleChangeFiltro("considerar", newValue)}
                />
              </Grid>

              {/* URGENCIA */}
              <Grid item xs={6} mb={2}>
                <Autocomplete
                  value={paramsFilter?.urgencia}
                  getOptionLabel={(option) => option}
                  options={urgencia}
                  size="small"
                  renderInput={(paramsFilter) => <TextField {...paramsFilter} label="Estado" variant="outlined" />}
                  onChange={(event, newValue) => handleChangeFiltro("urgencia", newValue)}
                />
              </Grid>

              {/* CONSIDERAR PAGO */}
              <Grid item xs={6} mb={2}>
                <Autocomplete
                  value={paramsFilter?.pago}
                  getOptionLabel={(option) => option}
                  options={pago}
                  size="small"
                  renderInput={(paramsFilter) => <TextField {...paramsFilter} label="Pago" variant="outlined" />}
                  onChange={(event, newValue) => handleChangeFiltro("pago", newValue)}
                />
              </Grid>

              {/* CONSIDERAR DIN */}
              <Grid item xs={6} mb={2}>
                <Autocomplete
                  value={paramsFilter?.din}
                  getOptionLabel={(option) => option}
                  options={din}
                  size="small"
                  renderInput={(paramsFilter) => <TextField {...paramsFilter} label="DIN" variant="outlined" />}
                  onChange={(event, newValue) => handleChangeFiltro("din", newValue)}
                />
              </Grid>

              {/* TIPO OPERACION */}
              <Grid item xs={12} mb={2}>
                <Autocomplete
                  value={paramsFilter?.tipo_operacion}
                  getOptionLabel={(option) => option}
                  options={operaciones}
                  size='small'
                  sx={{ minWidth: '240px' }}
                  renderInput={(params) => <TextField {...params} label="OperaciÃ³n" variant="outlined" />}
                  onChange={(event, newValue) => handleChangeFiltro('tipo_operacion', newValue)}
                />
              </Grid>

              {/* CLIENTE */}
              <Grid item xs={12} mb={2}>
                <Autocomplete
                  value={paramsFilter?.nombre_cliente}
                  getOptionLabel={(option) => option}
                  options={clientesAsociados}
                  size='small'
                  sx={{ minWidth: '240px' }}
                  renderInput={(params) => <TextField {...params} label="Clientes" variant="outlined" />}
                  onChange={(event, newValue) => handleChangeFiltro("nombre_cliente", newValue)}
                />
              </Grid>

              <Grid item xs={12} mb={2} sx={{ display: 'flex', gap: 1, justifyContent: 'space-between' }}>
                {/* NAVE */}
                <Autocomplete
                  value={paramsFilter?.nave}
                  getOptionLabel={(option) => option}
                  options={naves}
                  size='small'
                  sx={{ width: '240px' }}
                  renderInput={(paramsFilter) => <TextField {...paramsFilter} label="Nave" variant="outlined" />}
                  onChange={(event, newValue) => handleChangeFiltro("nave", newValue)}
                />
                {/* MANIFIESTO */}
                <Autocomplete
                  value={paramsFilter?.manifiesto}
                  getOptionLabel={(option) => option}
                  options={manifiestos}
                  size='small'
                  sx={{ width: '160px' }}
                  renderInput={(paramsFilter) => <TextField {...paramsFilter} label='Manifiesto' variant='outlined' />}
                  onChange={(event, newValue) => handleChangeFiltro("manifiesto", newValue)}
                  disabled={offManifiesto}
                />
              </Grid>

              <Grid item xs={12} mb={2}>
                {/* ADUANA */}
                <Autocomplete
                  value={paramsFilter?.aduana}
                  getOptionLabel={(option) => option}
                  options={aduanas}
                  size='small'
                  sx={{ minWidth: '240px' }}
                  renderTags={(value, getTagProps) =>
                    value.map((option, index) => (
                      <Chip
                        key={option}
                        variant="outlined"
                        size="small"
                        label={option}
                        {...getTagProps({ index })} />
                    ))
                  }
                  renderInput={(paramsFilter) => <TextField {...paramsFilter} label='Aduanas' variant='outlined' />}
                  onChange={(event, newValue) => handleChangeFiltro("aduana", newValue)}
                />
              </Grid>

              <Grid item xs={12} mb={2}>
                {/* EJECUTIVO */}
                <Autocomplete
                  value={paramsFilter?.ejecutivo}
                  getOptionLabel={(option) => option}
                  options={ejecutivos}
                  size="small"
                  sx={{ minWidth: '240px' }}
                  renderInput={(paramsFilter) => <TextField {...paramsFilter} label="Ejecutivo" variant="outlined" />}
                  onChange={(event, newValue) => handleChangeFiltro("ejecutivo", newValue)}
                />
              </Grid>

              <Grid item xs={12} mb={2}>
                {/* PEDIDOR */}
                <Autocomplete
                  value={paramsFilter?.pedidor}
                  getOptionLabel={(option) => option}
                  options={pedidores}
                  size="small"
                  sx={{ minWidth: '240px' }}
                  renderInput={(paramsFilter) => <TextField {...paramsFilter} label="Pedidor" variant="outlined" />}
                  onChange={(event, newValue) => handleChangeFiltro("pedidor", newValue)}
                />
              </Grid>

              <Grid item xs={12} sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end'}}>
                <Button
                  onClick={() => setIsOpen(false)}
                  variant="outlined"
                >
                  Cerrar
                </Button>
                <Button
                  onClick={() => handleChangeParams()}
                  endIcon={<CheckIcon />}
                  variant="contained"
                >
                  Aplicar
                </Button>

              </Grid>

            </Grid>

        </SwipeableDrawer>
      </Hidden>

    </nav>
  )
}

