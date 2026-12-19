import tenant from '@/tenants';
//REACT
import { useEffect, useState } from 'react';

//API
import { getAltoMonto, getFacturasTraspaso, } from '@/api';
//MATERIAL-UI
import {
  Button,
  Box,
  Checkbox,
  Container,
  FormControl,
  FormControlLabel,
  Grid,
  LinearProgress,
  MenuItem,
  Pagination,
  Select,
  Table,
  TableBody,
  TableContainer,
  TableRow,
  TableCell,
  Typography,
  Divider,
  RadioGroup,
  Radio,
  TextField,
  IconButton,
  Chip,
  Input,
  CircularProgress
} from '@mui/material';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import SaveAsRoundedIcon from '@mui/icons-material/SaveAsRounded';
import DescriptionRoundedIcon from '@mui/icons-material/DescriptionRounded';

//COMPONENTES
import { shadowContainer } from '@/components/containerStyle';
import Page from '@/components/Page';
import BuscarPorTraspaso from '@/components/gestionTraspaso/BuscarPor';
import TableHeader from '@/components/HeaderTable';
import CrearSolicitudTraspaso from '@/components/gestionTesoreria/CrearSolicitudTraspaso';
import RowListadoTraspaso from '@/components/gestionTesoreria/RowListadoTraspaso';
// import SnackBarTesoreria from '@/components/gestionTesoreria/SnackbarTesoreria'
// import ListaNotificacionesTesoreria from '@/components/gestionTesoreria/ListaNotificacionesTesoreria'

//COMPLEMENTOS
import { timedSwal } from '@/helpers/swalHelpers';
import { facturasSeleccionadasTraspaso, facturasTraspaso, gestionTesoreria, solicitudTraspaso } from '@/utils/headers';
import { LightTooltip } from '../MiGestionViewV2';
import { LoadingButton } from '@mui/lab';
import { ModalEnviarTraspaso } from '@/components/gestionTesoreria/ModalEnviarTraspaso';
import clienteAxios, { cloudEndpoint } from '@/config/axios';
import clienteAxiosCloud from '@/config/axiosCloud';
import { Autocomplete } from '@mui/material';
import { formatearFecha, formatearFechaHoraMinuto } from '@/components/GenericActions';
import LightTooltipComponent from '@/components/Tooltip/LightTooltip';
import { DocumentoNuevaVentana } from '@/utils/mostrarDocumento';
import { addCommas, removeNonNumeric } from '@/utils/validaciones';
import Swal from 'sweetalert2';
import { createFilterOptions } from '@mui/material/Autocomplete';

const filterOptions = createFilterOptions({
  // matchFrom: 'start',
  stringify: ({ nombre, rut, alias }) => `${nombre} // ${alias} // ${rut}`,
});

let initialState = {
  dirigidoA: '',
  monto: '',
  proveedor: '',
  egreso: '',
  sort_num_factura: -1
};

const GestionTraspaso = () => {
  // CONST
  const userLogged = JSON.parse(localStorage.getItem('UserLogged'))
  //console.log(userLogged);
  const nombreApellidoUserLogged = `${userLogged.nombres} ${userLogged.apellidos}`
  const perfilUserLogged = userLogged.perfil.nombre
  const currentUser = JSON.parse(localStorage.UserLogged).perfil
  const pageItems = [10, 25, 50, 100];

  // HOOKS
  const [ordenarPor, setOrdenarPor] = useState('');
  const [orden, setOrden] = useState('asc');
  const [isFetching, setIsFetching] = useState(false);
  const [solicitudes, setSolicitudes] = useState([]);
  const [solicitudesSeleccionadas, setSolicitudesSeleccionadas] = useState([]);
  const [isFetchingProv, setIsFetchingProv] = useState(false);
  const [proveedores, setProveedores] = useState([])
  const [sumarMontos, setSumarMontos] = useState(0);
  const [count, setCount] = useState(undefined);
  const [rowPerPage, setRowPerPage] = useState(50);
  const [page, setPage] = useState(1);
  const [error, setError] = useState(true);
  const [nombresCredencialesPagos, setNombresCredencialesPagos] = useState(undefined);
  const [loading, setLoading] = useState(false);
  const [altoMonto, setAltoMonto] = useState(false);

  const { perfil } = JSON.parse(localStorage.getItem('UserLogged'))

  const [state, setState] = useState(initialState);


  useEffect(() => {

    async function getInfoPagarA() {
      setIsFetchingProv(true)
      const responsePago = await clienteAxiosCloud.get('/beneficiario');
      if (responsePago.status === 200) {
        const opcionesHabilitadas = responsePago.data.filter(el => (el.status && el.habilitado))
        if (opcionesHabilitadas)
          setProveedores(opcionesHabilitadas)
      }
      setIsFetchingProv(false)
    }

    async function getNombresCredencialesPago() {
      const responseNombreCredencialesPagos = await clienteAxios.post('/credenciales_pagos/find_names');
      if (responseNombreCredencialesPagos.status === 200)
        setNombresCredencialesPagos(responseNombreCredencialesPagos.data);
    }

    getInfoPagarA()
    getNombresCredencialesPago()
  }, [])


  //FUNCIONES
  //DESPACHO ESPECIAL
  const handleChangeConsiderar = (e) => {
    if (e.target.name === 'considerar_altoMonto') {
      setAltoMonto(e.target.checked);
    }
  }
  const handleFilter = async () => {
    setIsFetching(true);
    const totalSinPuntos = parseInt(state.monto.split('.').join(''));
    const res = await getFacturasTraspaso({ ...state, monto: totalSinPuntos, provSelect: undefined });
    let solcitudesNew = res.data.map((item) => { return { ...item, checked: false } })
    setSolicitudes(solcitudesNew);
    setSolicitudesSeleccionadas([])
    setSumarMontos(0);
    setIsFetching(false);
  }


  const handleChangeProveedor = (value) => {
    setState(oldState => ({
      ...oldState,
      provSelect: value?.nombre ? value : null,
      proveedor: value?.nombre ? value.nombre : ''
    }));
    // setBuscarNumero(value?.nombre ? value.nombre : '');
  }

  useEffect(() => {
    let valida = true
    if (state.proveedor && state.dirigidoA && state.egreso && parseInt(state.monto.split('.').join('')) === sumarMontos) {
      valida = false
    }
    setError(valida)
  }, [state, sumarMontos])


  const handleChangeRowPerPage = (event) => {
    setRowPerPage(event.target.value);
    setPage(1)
    setState({
      ...state,
      limit: event.target.value,
      skip: 0,
    });
  };


  const handleChangePage = (event, value) => {
    setPage(value);
    setState((state) => ({
      ...state,
      limit: value * rowPerPage,
      skip: value * rowPerPage - rowPerPage,
    }));
  };


  const setSorted = nombre => event => {
    const isAsc = ordenarPor === nombre && orden === 'asc';
    setOrden(isAsc ? 'desc' : 'asc');
    setOrdenarPor(nombre);
    setState(values => {
      if (nombre === 'sort_num_factura') {
        delete values.sort_monto_total;
        delete values.sort_numero_despacho;
        delete values.sort_num_comp_traspaso;
        delete values.sort_fecha_solicitud;
      } else if (nombre === 'sort_num_comp_traspaso') {
        delete values.sort_monto_total;
        delete values.sort_numero_despacho;
        delete values.sort_num_factura;
        delete values.sort_fecha_solicitud;
      } else if (nombre === 'sort_fecha_solicitud') {
        delete values.sort_monto_total;
        delete values.sort_numero_despacho;
        delete values.sort_num_comp_traspaso;
        delete values.sort_num_factura;
      } else if (nombre === 'sort_monto_total') {
        delete values.sort_fecha_solicitud;
        delete values.sort_numero_despacho;
        delete values.sort_num_comp_traspaso;
        delete values.sort_num_factura;
      } else if (nombre === 'sort_numero_despacho') {
        delete values.sort_monto_total;
        delete values.sort_fecha_solicitud;
        delete values.sort_num_comp_traspaso;
        delete values.sort_num_factura;
      }
      return { ...values, [nombre]: isAsc ? -1 : 1, buscar: true };
    });
  };

  const handleChange = (name, value) => {
    setState({ ...state, [name]: value })
  }

  const handleSelectAll = (checked) => {
    if (checked) {
      // Selecciona todas
      const todas = solicitudes.map(s => ({ ...s, checked: true }));
      let total = todas.reduce((acc, f) => acc + Number(f.monto || 0), 0);
      setSumarMontos(total);
      setSolicitudes(todas);
      setSolicitudesSeleccionadas(todas);
    } else {
      // Deselecciona todas
      const ninguna = solicitudes.map(s => ({ ...s, checked: false }));
      setSumarMontos(0);
      setSolicitudes(ninguna);
      setSolicitudesSeleccionadas([]);
    }
  };

  const handleChangeChecked = (id, checked) => {
    setSolicitudes(prevSolicitudes => {
      const actualizado = prevSolicitudes.map(elemento =>
        String(elemento._id) === String(id)
          ? { ...elemento, checked }
          : elemento
      );

      const seleccionados = actualizado.filter(i => i.checked);

      let total = seleccionados.reduce((acc, f) => acc + Number(f.monto || 0), 0);

      setSumarMontos(total);

      setSolicitudesSeleccionadas(seleccionados);

      return actualizado;
    });
  };

  const handleSubmit = async () => {
    let solicitudesSelect = solicitudesSeleccionadas.map((item) => { return item._id })
    const solicitud = {
      array_ids: solicitudesSelect,
      num_comp_egreso: state.egreso,
      dirigidoA: state.dirigidoA,
      id_usuario: userLogged._id,
      usuario: nombreApellidoUserLogged,
      altoMonto: altoMonto,
      id_beneficiario: state.provSelect._id
    }
    try {
      setLoading(true)
      const response = await clienteAxios.put(cloudEndpoint('/pagos/v2/agregar_egreso'), solicitud);
      if (response.status === 200) {
        Swal.fire({
          icon: 'success',
          title: 'Enviado',
          text: 'El pago fue enviado con Ã©xito.'
        }).then(res => {
          if (res) {
            setState(initialState);
            setSolicitudes([]);
            setSolicitudesSeleccionadas([]);
          }
        });
      } else {
        Swal.fire({
          icon: 'error',
          title: 'No enviado',
          text: 'Ocurrio un error al intentar enviar el pago. Intente nuevamente.',
        });
      }
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Ocurrio un error',
        text: 'Lo sentimos, no hemos podido enviar el pago en estos momentos. Intente mÃ¡s tarde.',
      });
    } finally {
      setLoading(false)
    }
  }


  return (
    <>
      <Page title={"GestiÃ³n TesorerÃ­a | ${tenant?.texts?.appName || 'Agencia'}"}>
        <Container maxWidth='xl' >
          <Grid container sx={{ ...shadowContainer, pb: 2, pl: 2 }}  >
            <Grid item xs={12} sx={{ mb: 2 }}>
              <Typography sx={{ fontWeight: 'bold' }}>
                Listado de Documentos
              </Typography>
            </Grid>



            <Grid container>

              <Grid item xs={12} md={11} pl={{ xs: 0, md: 2 }} mt={{ xs: 2, md: 0 }}>
                <Grid container>
                  <Grid item xs={12} md={2}>
                    <Typography color={'default'}>Proveedor *</Typography>
                  </Grid>
                  <Grid item xs={12} md={3}>
                    {isFetchingProv ?
                      <CircularProgress size={'2rem'} />
                      :
                      <Autocomplete
                        //  onKeyDown={pressEnter}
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
                          handleChangeProveedor(value)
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
                    }
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <Button
                      variant='contained'
                      sx={{ height: 40, ml: 1 }}
                      disabled={state.proveedor ? false : true}
                      onClick={handleFilter}
                    >
                      Buscar
                    </Button>
                  </Grid>
                  {/* <Grid item xs={12} md={2} lg={1}>
                  <Button
                    variant='contained'
                    sx={{ height: 40, ml: 1 }}
                    onClick={handleSubmit}
                  >
                    Buscar
                  </Button>
                </Grid> */}
                </Grid>
              </Grid >

              <Grid item xs={12} md={11} pl={{ xs: 0, md: 2 }} mt={{ xs: 2, md: 2 }}>
                <Grid container>
                  <Grid item xs={12} md={2}>
                    <Typography color={'default'}>Solicitud para *</Typography>
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <Autocomplete
                      options={nombresCredencialesPagos ?? []}
                      inputValue={state.dirigidoA}
                      onChange={(_, value) => handleChange('dirigidoA', value ? `${value.nombres} ${value.apellidos}` : '')}
                      onInputChange={(_, value) => setState({ ...state, dirigidoA: value })}
                      getOptionLabel={option => `${option.nombres} ${option.apellidos}`}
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
                  </Grid>
                </Grid>
              </Grid >

              <Grid item xs={12} md={11} pl={{ xs: 0, md: 2 }} mt={{ xs: 2, md: 2 }}>
                <Grid container alignItems="center">
                  <Grid item xs={12} md={2}>
                    <Typography color="default">Monto *</Typography>
                  </Grid>

                  <Grid item xs={12} md={2}>
                    <Input
                      id="montoInput"
                      type="text"
                      disableUnderline
                      sx={sxInputMui}
                      value={addCommas(removeNonNumeric(state.monto))}
                      onChange={e => handleChange('monto', e.target.value)}
                    />
                  </Grid>

                  {/* ðŸ‘‡ Checkbox en la misma fila */}
                  <Grid item xs={12} md="auto" sx={{ ml: 2 }}>
                    <LightTooltip
                      title="Al activar esta opciÃ³n el pago se considerarÃ¡ como Alto Monto"
                    >
                      <FormControlLabel
                        label="Alto monto"
                        control={
                          <Checkbox
                            name="considerar_altoMonto"
                            color="primary"
                            checked={altoMonto}
                            onChange={handleChangeConsiderar}
                          />
                        }
                      />
                    </LightTooltip>
                  </Grid>
                </Grid>
              </Grid>

              <Grid item xs={12} md={11} pl={{ xs: 0, md: 2 }} mt={{ xs: 2, md: 2 }}>
                <Grid container>
                  <Grid item xs={12} md={2}>
                    <Typography color={'default'}>Nro Egreso *</Typography>
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <Input
                      id='egresoInput'
                      type='text'
                      disableUnderline
                      sx={sxInputMui}
                      value={removeNonNumeric(state.egreso)}
                      onChange={e => handleChange('egreso', e.target.value)}
                    />
                  </Grid>
                  {/* <Grid item xs={12} md={2}>
                  <Button
                    variant='contained'
                    sx={{ height: 40, ml: 1 }}
                    disabled={error}
                    onClick={handleFilter}
                  >
                    Buscar
                  </Button>
                </Grid> */}
                </Grid>
              </Grid >
            </Grid>

            {/* <Grid item xs={12}>
            <Divider sx={{ my: 2 }} />
          </Grid> */}

          </Grid>

          {/* main */}
          <Grid container>
            <Grid item xs={12} md={7} sx={{ pr: 1 }} >
              <Grid container sx={{ ...shadowContainer, height: '100%' }}>
                <Grid item xs={12} md={12} >
                  {isFetching && <LinearProgress />}

                  <TableContainer sx={{ p: 0.5 }}>
                    <Table stickyHeader sx={isFetching ? { opacity: 0.5 } : {}}>
                      <TableHeader
                        headers={facturasTraspaso}
                        ordenarPor={ordenarPor}
                        orden={orden}
                        setSorted={setSorted}
                        rowCount={solicitudes.length}
                        numSelected={solicitudesSeleccionadas.length}
                        onSelectAllClick={(e) => handleSelectAll(e.target.checked)}
                      />

                      <TableBody>
                        {isFetching && (
                          <TableRow>
                            <TableCell colSpan={12}><LinearProgress /></TableCell>
                          </TableRow>
                        )}

                        {solicitudes?.length > 0 ? (
                          solicitudes.map((solicitud) => (
                            <TableRow
                              key={solicitud._id}
                              hover
                              sx={{ boxShadow: '0 2px 1px #e3e3e3', transition: 'ease-out 0.3s' }}
                            >
                              {/* Checkbox */}
                              <TableCell padding='checkbox' sx={{ paddingY: '8px', paddingRight: '6px' }}>
                                <Checkbox
                                  checked={solicitud.checked}
                                  onChange={(e) => handleChangeChecked(solicitud._id, e.target.checked)}
                                />
                              </TableCell>

                              {/* Nro Factura */}
                              <TableCell sx={{ paddingY: '8px', paddingX: 1 }} scope='row'>
                                <Typography sx={{ fontSize: { xs: '11px', lg: '13px' }, fontWeight: 'bold' }}>
                                  {solicitud?.num_factura}
                                </Typography>
                              </TableCell>

                              {/* Fecha Factura */}
                              <TableCell sx={{ paddingY: '8px', paddingX: 1 }}>
                                <Typography sx={{ fontSize: { xs: "11px", lg: "12px" } }}>
                                  {formatearFecha(solicitud?.fecha_factura)}
                                </Typography>
                              </TableCell>

                              {/* Monto */}
                              <TableCell sx={{ paddingY: '8px', paddingX: 1 }}>
                                <Typography sx={{ fontSize: { xs: "11px", lg: "12px" } }}>
                                  $ {solicitud?.monto?.toLocaleString()}
                                </Typography>
                              </TableCell>

                              {/* Despacho */}
                              <TableCell sx={{ paddingY: '8px', paddingX: 1 }} scope='row'>
                                <Typography sx={{ fontSize: { xs: "11px", lg: "13px" } }}>
                                  {solicitud?.numero_despacho}
                                </Typography>
                              </TableCell>

                              {/* Nro. Traspaso */}
                              <TableCell sx={{ paddingX: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                {solicitud?.num_comp_traspaso ? (
                                  <Typography sx={{ fontSize: { xs: '11px', lg: '12px' }, fontWeight: 'bold' }}>
                                    {solicitud.num_comp_traspaso}
                                  </Typography>
                                ) : (
                                  <Chip
                                    label="No disponible"
                                    variant="outlined"
                                    sx={{ fontSize: '10px', fontWeight: 500 }}
                                  />
                                )}

                                {solicitud?.doc_comp_traspaso ? (
                                  <LightTooltipComponent
                                    title="Visualizar comprobante de traspaso"
                                    placement="top"
                                    children={
                                      <IconButton
                                        color="primary"
                                        onClick={() => DocumentoNuevaVentana(solicitud.doc_comp_traspaso)}
                                      >
                                        <DescriptionRoundedIcon />
                                      </IconButton>
                                    }
                                  />
                                ) : solicitud?.num_comp_traspaso ? (
                                  <IconButton disabled>
                                    <DescriptionRoundedIcon />
                                  </IconButton>
                                ) : null}
                              </TableCell>
                            </TableRow>
                          ))
                        ) : (
                          <TableRow>
                            <TableCell colSpan={12} align="center">
                              <ErrorOutlineIcon />
                              <Typography>No se encontraron coincidencias</Typography>
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>

                    </Table>
                    {/* pagination */}
                    <Grid
                      container
                      sx={{
                        alignItems: 'center',
                        borderTop: "1px solid #f4f6f8",
                        paddingTop: '10px',
                        justifyContent: 'flex-end',
                      }}
                    >
                      <Grid
                        item
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                        }}
                      >
                        <Typography fontSize={'13px'}>
                          Despachos por pÃ¡gina:
                        </Typography>
                        <FormControl
                          sx={{ m: 1 }}
                          size="small"
                        >
                          <Select
                            id="select-item-page"
                            value={rowPerPage}
                            onChange={handleChangeRowPerPage}
                          >
                            {
                              pageItems.map(pageItem =>
                                <MenuItem
                                  key={pageItem}
                                  value={pageItem}>{pageItem}
                                </MenuItem>
                              )
                            }
                          </Select>
                        </FormControl>
                      </Grid>
                      <Pagination
                        boundaryCount={1}
                        count={solicitudes?.length > 0 && Math.round(count / rowPerPage + 0.5)}
                        defaultPage={1}
                        onChange={handleChangePage}
                        page={page}
                        showFirstButton
                        showLastButton
                      />
                    </Grid>
                  </TableContainer>
                </Grid>
              </Grid>
            </Grid>

            <Grid item xs={12} md={5} >
              <Grid container sx={{ ...shadowContainer, height: '96%' }}>

                <Grid item xs={12} md={12} >
                  <TableContainer sx={{ p: 0.5 }}>
                    <Table stickyHeader sx={isFetching ? { opacity: 0.5 } : {}}>
                      <TableHeader
                        headers={facturasSeleccionadasTraspaso}
                        ordenarPor={ordenarPor}
                        orden={orden}
                        setSorted={setSorted}
                      />
                      <TableBody>
                        {solicitudesSeleccionadas?.length > 0
                          ?
                          solicitudesSeleccionadas.map((solicitud, i) =>

                            <TableRow
                              key={solicitud._id}
                              hover
                              sx={{ boxShadow: '0 2px 1px #e3e3e3', transition: 'ease-out 0.3s' }}
                            >
                              <TableCell padding='checkbox' sx={{ paddingY: '8px', paddingRight: '6px' }}>
                                <Checkbox checked={true} onChange={(e) => handleChangeChecked(solicitud._id, e.target.checked)} />
                              </TableCell>

                              {/* Nro. Factura */}
                              <TableCell sx={{ paddingY: '8px', paddingX: 1, }} scope='row'>
                                <Typography sx={{ fontSize: { xs: '11px', lg: '13px', fontWeight: 'bold' } }}>
                                  {solicitud?.num_factura}
                                </Typography>
                              </TableCell>

                              {/* Monto */}
                              <TableCell sx={{ paddingY: '8px', paddingX: 1, }}>
                                <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
                                  $ {solicitud?.monto?.toLocaleString()}
                                </Typography>
                              </TableCell>
                            </TableRow>
                          )
                          :
                          <TableRow>
                            <TableCell colSpan={12} align={'center'}>
                              <ErrorOutlineIcon />
                              <Typography >No ha seleccionado ningÃºn documento</Typography>
                            </TableCell>
                          </TableRow>
                        }
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
          <Box sx={{ height: 120 }} />  {/* ðŸ‘ˆ solo agregas esto */}

          <Grid
            container
            sx={{
              position: 'fixed',
              right: 16,
              bottom: 16,
              width: { xs: 'calc(100% - 32px)', sm: 360 },
              borderRadius: 2,
              p: 2,
              boxShadow: 3,
              bgcolor: 'white',
              zIndex: 1300
            }}

          >            <Grid item xs={12} align='right' sx={{ pt: 2 }}>
              {(solicitudes?.length > 0 && parseInt(state.monto.split('.').join('')) !== sumarMontos) &&
                <Typography color='error'>
                  *La suma de los montos debe ser igual al monto ingresado
                </Typography>
              }
              <Typography
                // color={(error.montoTotal && total) && 'error'}
                sx={{ fontWeight: 'bold' }}
              >
                Sumatoria despachos seleccionados: $ {sumarMontos ? sumarMontos.toLocaleString() : 0}
              </Typography>
              <Typography>
                Saldo entre monto ingresado y seleccionado: $ {(state.monto && sumarMontos) ? (parseInt(state.monto.split('.').join('')) - sumarMontos).toLocaleString() : 0}
              </Typography>
            </Grid>
            <Grid item xs={12}>
              <Divider sx={{ my: 2 }} />
            </Grid>
            <Grid item xs={12} md={12} textAlign={{ xs: 'center', md: 'center' }} mt={{ xs: 4, md: 0 }}>
              <LightTooltip title='Enviar pago traspaso'>
                <LoadingButton
                  variant='contained'
                  color='primary'
                  sx={{ height: 40 }}
                  loading={loading}
                  onClick={handleSubmit}
                  loadingPosition='start'
                  startIcon={<SaveAsRoundedIcon />}
                  disabled={error}
                >
                  Enviar pago traspaso
                </LoadingButton>
              </LightTooltip>
            </Grid>
          </Grid>
        </Container>
      </Page >
    </>
  );
};

export default GestionTraspaso;


export const sxInputMui = {
  border: '1px solid #C4C4C4',
  borderRadius: '3px',
  width: '100%',
  height: '36px',
  pl: 1,
  pr: 1
}


