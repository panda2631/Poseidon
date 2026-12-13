import tenant from '@/tenants';
import { Autocomplete, Button, Chip, Drawer, Grid, Hidden, TextField, Typography } from "@mui/material"
import { makeStyles } from '@/utils/makeStylesCompat';
import Scrollbars from '../Scrollbars';
import CheckIcon from '@mui/icons-material/Check';
import { useEffect, useState } from 'react';
import useGetFilterData from '@/hooks/api/home/useGetFilterData';
import Swal from 'sweetalert2';

const DRAWER_WIDTH = 450;
const useStyles = makeStyles((theme) => {
  return {
    drawerPaper: {
      width: DRAWER_WIDTH,
      background: theme.palette.background.default
    }
  }
});

const initialState = {
  calendario: false,
  considerar: ['En proceso'],
  din: ['Aprobada'],
  nave: [],
  aduana: [],
  limit: 50,
  numero_despacho: undefined,
  fecha_pago_desde: undefined,
  fecha_pago_hasta: undefined,
  skip: 0,
  sort_eta: -1,
}

export const MenuFilter = ({ isOpen, setIsOpen, initialParams, setParams, paramsFilter, setParamsFilter, handleChangeFiltro, setIsActived, perfil }) => {

  const classes = useStyles();

  const [offManifiesto, setOffManifiesto] = useState(true);

  const { operaciones, clientes, aduanas, naves, manifiestos, ejecutivos, pedidores, getManifiestoByNave, considerar, urgencia, pago, din } = useGetFilterData();


  useEffect(() => {
    if (paramsFilter?.nave?.length === 0) {
      setParamsFilter((paramsFilter) => ({
        ...paramsFilter,
        manifiesto: []
      }))
      setOffManifiesto(true);
    } else if (paramsFilter?.nave !== '') {
      getManifiestoByNave(paramsFilter?.nave);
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

    if (Object.keys(paramsFilter).length !== 0) {
      const setNewFilter = Object.assign(initialParams, paramsFilter);
      setParams(setNewFilter);
      setIsActived(true);
      setIsOpen(false);
      return
    }
    setIsActived(false);
    Swal.fire({ title: "Error", icon: "info", text: "Debes seleccionar al menos un filtro.", closeOnClickOutside: false, closeOnEsc: false, showCancelButton: false, showConfirmButton: false, buttons: false })
  }

  // clean
  const handleChangeLimpiarParamsFilter = () => {
    setParams(initialParams);
    setParamsFilter({});
    setIsActived(false);
    setIsOpen(false);
  }


  return (
    <nav className={classes.drawer}>
      <Hidden>
        <Drawer
          anchor="right"
          open={isOpen}
          variant="temporary"
          onClose={() => setIsOpen(false)}
          sx={{ zIndex: 1100 }}
          classes={{ paper: classes.drawerPaper }}
        >
          <Scrollbars>

            <Grid container justifyContent={'space-between'} sx={{ p: '100px 24px' }}>

              <Grid item xs={12} mb={3} sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography
                  sx={{ color: tenant.palette.secondary.main, fontWeight: 'bold' }}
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
                  value={paramsFilter?.fecha_recepcion_desde?.toString() ?? ''}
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
                  value={paramsFilter?.fecha_recepcion_hasta?.toString() ?? ''}
                  onChange={(e) => handleChangeFiltro('fecha_recepcion_hasta', e.target.value)}
                />
              </Grid>

              {/* FECHA SIGAD DESDE */}
              <Grid item xs='auto' mb={2}>
                <TextField
                  sx={{ minWidth: '190px' }}
                  size='small'
                  id='start'
                  label='Fecha SIGAD desde'
                  type="date"
                  InputLabelProps={{
                    shrink: true,
                  }}
                  value={paramsFilter?.fecha_estimada_arribo_desde?.toString() ?? ''}
                  onChange={(e) => handleChangeFiltro('fecha_estimada_arribo_desde', e.target.value)}
                />
              </Grid>

              {/* FECHA SIGAD HASTA */}
              <Grid item xs='auto' mb={2}>
                <TextField
                  sx={{ minWidth: '190px' }}
                  size='small'
                  id='end'
                  label='Fecha SIGAD hasta'
                  type="date"
                  InputLabelProps={{
                    shrink: true,
                  }}
                  value={paramsFilter?.fecha_estimada_arribo_hasta?.toString() ?? ''}
                  onChange={(e) => handleChangeFiltro('fecha_estimada_arribo_hasta', e.target.value)}
                />
              </Grid>

              {/* FECHA PAGO DESDE */}
              <Grid item xs='auto' mb={2}>
                <TextField
                  sx={{ minWidth: '190px' }}
                  size='small'
                  id='start'
                  label='Fecha pago desde'
                  type="date"
                  InputLabelProps={{
                    shrink: true,
                  }}
                  value={paramsFilter?.fecha_pago_desde?.toString() ?? ''}
                  onChange={(e) => handleChangeFiltro('fecha_pago_desde', e.target.value)}
                />
              </Grid>

              {/* FECHA PAGO HASTA */}
              <Grid item xs='auto' mb={2}>
                <TextField
                  sx={{ minWidth: '190px' }}
                  size='small'
                  id='end'
                  label='Fecha pago hasta'
                  type="date"
                  InputLabelProps={{
                    shrink: true,
                  }}
                  value={paramsFilter?.fecha_pago_hasta?.toString() ?? ''}
                  onChange={(e) => handleChangeFiltro('fecha_pago_hasta', e.target.value)}
                />
              </Grid>

              {/* TIPO OPERACION */}
              <Grid item xs={12} mb={2}>
                <Autocomplete
                  value={paramsFilter?.tipo_operacion?.toString()}
                  getOptionLabel={(option) => option}
                  options={operaciones}
                  size='small'
                  sx={{ minWidth: '240px' }}
                  renderInput={(params) => <TextField {...params} label="OperaciÃ³n" variant="outlined" />}
                  onChange={(_, newValue) => handleChangeFiltro('tipo_operacion', newValue)}
                />
              </Grid>

              {/* CLIENTE */}
              <Grid item xs={12} mb={2}>
                <Autocomplete
                  value={paramsFilter?.nombre_cliente?.toString()}
                  getOptionLabel={(option) => option}
                  options={clientes}
                  size='small'
                  sx={{ minWidth: '240px' }}
                  renderInput={(paramsFilter) => <TextField {...paramsFilter} label="Clientes" variant="outlined" />}
                  onChange={(_, newValue) => handleChangeFiltro("nombre_cliente", newValue)}
                />
              </Grid>

              <Grid item xs={12} mb={2} sx={{ display: 'flex', gap: 1, justifyContent: 'space-between' }}>
                {/* NAVE */}
                <Autocomplete
                  value={paramsFilter?.nave?.toString()}
                  getOptionLabel={(option) => option}
                  options={naves}
                  size='small'
                  sx={{ width: '240px' }}
                  renderInput={(paramsFilter) => <TextField {...paramsFilter} label="Nave" variant="outlined" />}
                  onChange={(_, newValue) => handleChangeFiltro("nave", newValue)}
                />
                {/* MANIFIESTO */}
                <Autocomplete
                  value={paramsFilter?.manifiesto?.toString()}
                  getOptionLabel={(option) => option}
                  options={manifiestos}
                  size='small'
                  sx={{ width: '160px' }}
                  renderInput={(paramsFilter) => <TextField {...paramsFilter} label='Manifiesto' variant='outlined' />}
                  onChange={(_, newValue) => handleChangeFiltro("manifiesto", newValue)}
                  disabled={offManifiesto}
                />
              </Grid>

              <Grid item xs={12} mb={2}>
                {/* ADUANA */}
                <Autocomplete
                  value={paramsFilter?.aduana?.toString()}
                  getOptionLabel={(option) => option}
                  // limitTags={2}
                  // multiple
                  options={aduanas}
                  size='small'
                  sx={{ minWidth: '240px' }}
                  renderTags={(value, getTagProps) =>
                    value.map((option, index) => (
                      <Chip
                        key={index}
                        variant="outlined"
                        size="small"
                        label={option}
                        {...getTagProps({ index })} />
                    ))
                  }
                  renderInput={(paramsFilter) => <TextField {...paramsFilter} label='Aduanas' variant='outlined' />}
                  onChange={(_, newValue) => handleChangeFiltro("aduana", newValue)}
                />
              </Grid>

              <Grid item xs={12} mb={2}>
                {/* EJECUTIVO */}
                <Autocomplete
                  value={paramsFilter?.ejecutivo?.toString()}
                  getOptionLabel={(option) => option}
                  options={ejecutivos}
                  size="small"
                  sx={{ minWidth: '240px' }}
                  renderInput={(paramsFilter) => <TextField {...paramsFilter} label="Ejecutivo" variant="outlined" />}
                  onChange={(_, newValue) => handleChangeFiltro("ejecutivo", newValue)}
                />
              </Grid>

              <Grid item xs={12} mb={2}>
                {/* PEDIDOR */}
                <Autocomplete
                  value={paramsFilter?.pedidor?.toString()}
                  getOptionLabel={(option) => option}
                  options={pedidores}
                  size="small"
                  sx={{ minWidth: '240px' }}
                  renderInput={(paramsFilter) =>
                    <TextField {...paramsFilter} label="Pedidor" variant="outlined" />
                  }
                  onChange={(_, newValue) => handleChangeFiltro("pedidor", newValue)}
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
      </Hidden>
    </nav>
  )
}


