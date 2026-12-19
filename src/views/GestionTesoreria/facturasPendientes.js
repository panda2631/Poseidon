import tenant from '@/tenants';
//React
import { useState, useEffect } from 'react';

//ConexiÃ³n
import clienteAxios, { cloudEndpoint } from '@/config/axios';

//Material-ui
import {
  Autocomplete,
  Container,
  Table,
  TableBody,
  TableContainer,
  Typography,
  TextField,
  FormControl,
  FormControlLabel,
  Checkbox,
  Grid,
  Button,
  MenuItem,
  Select,
  LinearProgress,
  Pagination,
  TableRow,
  TableCell,
  Divider,
  Modal,
  Paper,
  TableHead
} from '@mui/material';
import { makeStyles } from '@/utils/makeStylesCompat';
import { CloseRounded } from '@mui/icons-material';
import SearchIcon from '@mui/icons-material/Search';
import TableViewIcon from '@mui/icons-material/TableView';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

//Componentes
import { shadowContainer } from '@/components/containerStyle';
import Page from '../../components/Page';
import BuscarPor from '@/components/gestionTesoreria/BuscarPor';
import TableHeader from '../../components/HeaderTable';
import useGetSolicitudes from '../../hooks/api/tesoreria/useGetSolicitudes';
import RowListadoFacturasPendientes from '../../components/gestionTesoreria/RowListadoFacturasPendientes';

//Complementos
import { facturasPendientesTesoreria } from '../../utils/headers';
import multiDataSet from '../../utils/tableDataSourceFacturas';
import ExportExcel from '../../utils/ExcelExport'
import ExcelExportModalListaCompleta from '@/components/gestionTesoreria/ExcelExportModalListaCompleta';

export default function FacturasPendientes() {
  const { nombres, apellidos, perfil, _id } = JSON.parse(localStorage.getItem('UserLogged'))
  let usuarioCreacion
  if (apellidos.length > 0) {
    usuarioCreacion = `${nombres} ${apellidos}`
  } else {
    usuarioCreacion = `${nombres}`
  }
  const nombreApellidoUserLogged = usuarioCreacion;
  const pageItems = [10, 25, 50, 100];

  const useStyles = makeStyles({
    modal: { marginTop: 10, overflow: 'scroll', },
    table: {},
  });

  const classes = useStyles();

  const [ordenarPor, setOrdenarPor] = useState('');
  const [showModalSolicitados, setShowModalSolicitados] = useState(false);
  const [orden, setOrden] = useState('asc');
  const [rowPerPage, setRowPerPage] = useState(50);
  const [page, setPage] = useState(1);
  const [dataExcelModalListaCompleta, setDataExcelModalListaCompleta] = useState([])
  const [listaUsuarios, setListaUsuarios] = useState([])
  const [solicitado, setSolicitado] = useState('')
  const [usuariosLoading, setUsuariosLoading] = useState(true)
  const [defaultValue, setDefaultValue] = useState((perfil.nombre === 'Gerencia' || perfil.nombre === 'Jefe contable') ? '' : { nombre: nombreApellidoUserLogged })


  let initialState = {}
  switch (perfil.nombre) {
    case 'Gerencia':
      initialState = {
        habilitado: true,
        limit: 50,
        skip: 0,
        sort_fecha_solicitud: -1,
        factura_pendiente: true,
        numero_despacho: '',
        dirigidoA: '',
        usuario_creacion: '',
        id: _id,
      }
      break
    case 'Jefe contable':
      initialState = {
        habilitado: true,
        limit: 50,
        skip: 0,
        sort_fecha_solicitud: -1,
        factura_pendiente: true,
        numero_despacho: '',
        dirigidoA: '',
        usuario_creacion: '',
        id: _id,
      }
      break
    case 'Contable Banco':
      initialState = {
        habilitado: true,
        limit: 50,
        skip: 0,
        sort_fecha_solicitud: -1,
        factura_pendiente: true,
        numero_despacho: '',
        dirigidoA: nombreApellidoUserLogged,
        usuario_creacion: '',
        id: _id,
      }
      break
    case 'Ejecutivo':
    case 'Operaciones':
    case 'Contable':
      initialState = {
        habilitado: true,
        limit: 50,
        skip: 0,
        sort_fecha_solicitud: -1,
        factura_pendiente: true,
        numero_despacho: '',
        dirigidoA: '',
        usuario_creacion: nombreApellidoUserLogged,
        id: _id,
      }
      break
    default:
      break
  }

  const [filters, setFilters] = useState(initialState);
  const { dataExcel, data, length, loading, fetchData } = useGetSolicitudes(filters)


  useEffect(() => {
    const getListaUsuarios = async () => {
      let response = await clienteAxios.post(cloudEndpoint('/pagos/v2/pendientes_por_nombre'), { sort_cantidad: 1, id: _id });

      if (response.status === 200) {
        setListaUsuarios(response.data.data);
        switch (perfil.nombre) {
          case 'Gerencia':
            setDefaultValue({ nombre: '', cantidad_pago: 0 })
            break
          case 'Contable Banco':
            setDefaultValue(listaUsuarios.find(el => el.nombre === nombreApellidoUserLogged))
            break
          case 'Jefe contable':
            setDefaultValue({ nombre: '', cantidad_pago: 0 })
            break
          case 'Ejecutivo':
          case 'Operaciones':
          case 'Contable':
            setDefaultValue(listaUsuarios.find(el => el.nombre === nombreApellidoUserLogged))
            break
          default:
            break
        }
        setUsuariosLoading(false)
      }
    };

    if (usuariosLoading) getListaUsuarios()
  }, [usuariosLoading, perfil.nombre, _id, nombreApellidoUserLogged, listaUsuarios, defaultValue])


  useEffect(() => {
    switch (perfil.nombre) {
      case 'Gerencia':
        setFilters(prevState => ({
          ...prevState,
          usuario_creacion: solicitado?.nombre ?? ''
        }));
        break
      case 'Contable Banco':
        setFilters(prevState => ({
          ...prevState,
          dirigidoA: nombreApellidoUserLogged ?? '',
          usuario_creacion: solicitado?.nombre ?? '',
        }));
        break
      case 'Jefe contable':
        setFilters(prevState => ({
          ...prevState,
          usuario_creacion: solicitado?.nombre ?? ''
        }));
        break
      case 'Ejecutivo':
      case 'Operaciones':
      case 'Contable':
        setFilters(prevState => ({
          ...prevState,
          dirigidoA: '',
          usuario_creacion: solicitado?.nombre ?? nombreApellidoUserLogged
        }));
        break
      default:
        break
    }
  }, [solicitado, perfil.nombre, nombreApellidoUserLogged])


  const handleFacturaPendiente = e => {
    if (e.target.name === 'considerar_factura_pendiente' && e.target.checked) {
      setFilters(prevState => ({
        ...prevState,
        factura_pendiente: true,
        skip: 0,
      }))
      setSolicitado({ nombre: '', cantidad_pago: listaUsuarios?.reduce((a, b) => a + b?.cantidad_pago, 0) })
    } else if (e.target.name === 'considerar_terminados' && e.target.checked) {
      setFilters(prevState => ({
        ...prevState,
        factura_pendiente: false,
        skip: 0,
      }))
      setSolicitado({ nombre: '', cantidad_pago: listaUsuarios?.reduce((a, b) => a + b?.cantidad_pago, 0) })
    }
  }


  const handleChangeRowPerPage = (event) => {
    setRowPerPage(event.target.value);
    setPage(1)
    setFilters({
      ...filters,
      limit: event.target.value,
      skip: 0,
    });
  };


  const handleChangePage = (event, value) => {
    setPage(value);
    setFilters({
      ...filters,
      limit: value * rowPerPage,
      skip: value * rowPerPage - rowPerPage,
    });
  };


  const setSorted = nombre => event => {
    const isAsc = ordenarPor === nombre && orden === 'asc';
    setOrden(isAsc ? 'desc' : 'asc');
    setOrdenarPor(nombre);
    setFilters(values => {
      if (nombre === 'sort_fecha_solicitud') {
        delete values.sort_monto_total;
        delete values.sort_numero_despacho;
      } else if (nombre === 'sort_monto_total') {
        delete values.sort_fecha_solicitud;
        delete values.sort_numero_despacho;
      } else if (nombre === 'sort_numero_despacho') {
        delete values.sort_fecha_solicitud;
        delete values.sort_monto_total;
      }
      return { ...values, [nombre]: isAsc ? -1 : 1, buscar: true };
    });
  };


  return (
    <>
      <Page title={"GestiÃ³n TesorerÃ­a | ${tenant?.texts?.appName || 'Agencia'}"}>
        <Container maxWidth='xl'>
          <Grid container sx={{ ...shadowContainer, p: 2 }}>
            <Grid item xs={12}>
              <Typography sx={{ fontWeight: 'bold', mb: 2 }}>
                Facturas pendientes
              </Typography>
            </Grid>
            <BuscarPor setState={setFilters} state={filters} />

            <Grid item xs={12}>
              <Divider sx={{ my: 2 }} />
            </Grid>

            <Grid item xs={12} sm='auto' md={1} lg='auto' display='flex' justifyContent='center' alignItems='center'>
              <Typography fontSize={14}>Filtrar por: </Typography>
            </Grid>

            <Grid
              item
              xs={12}
              sm='auto'
              md={5}
              lg={3}
              display='flex'
              justifyContent={{ xs: 'center', sm: 'left' }}
              alignItems='center'
              pl={{ xs: 0, sm: 1, md: 0, lg: 1 }}
            >
              <FormControlLabel
                label='Factura Pendiente'
                control={
                  <Checkbox
                    name='considerar_factura_pendiente'
                    color='primary'
                    checked={filters.factura_pendiente}
                    onChange={handleFacturaPendiente}
                  />
                }
              />
              <FormControlLabel
                label='Terminado'
                control={
                  <Checkbox
                    name='considerar_terminados'
                    color='primary'
                    checked={!filters.factura_pendiente}
                    onChange={handleFacturaPendiente}
                  />}
              />
            </Grid>
            {
              !filters.factura_pendiente &&
              <>
                <Grid
                  item
                  xs={12}
                  sm={3}
                  md={2}
                  mr={2}
                  lg='auto'
                  pl={{ xs: 1, sm: 0, lg: 1 }}
                  mt={{ xs: 2, md: 0 }}
                  display='flex'
                  justifyContent={{ xs: 'center', sm: 'left' }}
                  alignItems='center'
                >
                  <Typography fontSize={14}>Buscar por solicitado:</Typography>
                </Grid>
                <Autocomplete
                  defaultValue={defaultValue}
                  sx={{ minWidth: '300px' }}
                  inputValue={solicitado?.nombre}
                  disabled={usuariosLoading}
                  options={usuariosLoading ? [{ nombre: "Cargando..." }] : listaUsuarios}
                  getOptionLabel={(option) => option.nombre ? option.nombre : ''}
                  renderInput={(params) => <TextField {...params} size='small' label={usuariosLoading ? 'Cargando...' : solicitado.nombre !== '' ? 'Solicitados' : 'Todos'} variant='outlined' />}
                  onChange={(_, value, reason) => {
                    reason === 'clear' ?
                      setSolicitado({ nombre: '', cantidad_pago: listaUsuarios?.reduce((a, b) => a + b?.cantidad_pago, 0) }) :
                      setSolicitado(value)
                  }}
                />
              </>
            }
            {
              filters.factura_pendiente &&
              <>
                <Grid
                  item
                  xs={12}
                  sm={4}
                  md={6}
                  lg={2}
                  mt={{ xs: 2, md: 0 }}
                  pl={{ xs: 0, lg: 2 }}
                  display='flex'
                  justifyContent={{ xs: 'center', sm: 'right' }}
                  alignItems='center'
                >
                  <Button
                    endIcon={<TableViewIcon />}
                    variant="contained"
                    onClick={() => setShowModalSolicitados(true)}
                    sx={{ marginRight: 1, width: { xs: '100%', md: '50%', lg: '100%' } }}
                  >
                    Lista Completa
                  </Button>
                </Grid>

                <Grid
                  item
                  xs={12}
                  sm={3}
                  md={2}
                  mr={1}
                  lg='auto'
                  pl={{ xs: 1, sm: 0, lg: 1 }}
                  mt={{ xs: 2, md: 0 }}
                  display='flex'
                  justifyContent={{ xs: 'center', sm: 'left' }}
                  alignItems='center'
                >
                  <Typography fontSize={14}>Buscar por solicitado:</Typography>
                </Grid>

                <Grid
                  item
                  xs={12}
                  sm={5}
                  md={6}
                  lg={2}
                  pl={{ xs: 1, sm: 0 }}
                  mt={{ xs: 2, md: 0 }}
                  display='flex'
                  justifyContent={{ xs: 'center', sm: 'left' }}
                  alignItems='center'
                >
                  <Autocomplete
                    defaultValue={defaultValue}
                    sx={{ flexGrow: 1 }}
                    inputValue={solicitado?.nombre}
                    disabled={usuariosLoading}
                    options={usuariosLoading ? [{ nombre: "Cargando..." }] : listaUsuarios}
                    getOptionLabel={(option) => option.nombre ? option.nombre : ''}
                    renderInput={(params) => <TextField {...params} size='small' label={usuariosLoading ? 'Cargando...' : solicitado ? 'Solicitados' : 'Todos'} variant='outlined' />}
                    onChange={(_, value, reason) => {
                      reason === 'clear' ?
                        setSolicitado({ nombre: '', cantidad_pago: listaUsuarios?.reduce((a, b) => a + b?.cantidad_pago, 0) }) :
                        setSolicitado(value)
                    }}
                  />
                </Grid>

                <Grid item xs={10} sm={3} lg='auto' pl={1} mt={{ xs: 2, md: 1, lg: 0 }}>
                  {listaUsuarios[0]?.nombre !== 0 &&
                    <TextField
                      size="small"
                      variant="outlined"
                      sx={{ backgroundColor: '#FFCBCB', input: { color: '#000000' }, borderRadius: '8px' }}
                      value={`${solicitado?.cantidad_pago ??
                        ((perfil.nombre === 'Gerencia' || perfil.nombre === 'Jefe contable') ?
                          listaUsuarios?.reduce((a, b) => a + b?.cantidad_pago, 0) :
                          listaUsuarios.find(el => el.nombre === nombreApellidoUserLogged)?.cantidad_pago ?? 0)} ${solicitado?.cantidad_pago === 1 ? 'Pendiente' : 'Pendientes'}`}
                      disabled
                    />
                  }
                </Grid>

                <Grid item xs={2} sm={1} pl={1} mt={{ xs: 2, md: 0 }}>
                  <ExportExcel
                    data={dataExcel}
                    dataSet={multiDataSet}
                    nameSheet={'exportacion-facturas-pendientes'}
                    facturasPendientes
                  />
                </Grid>
              </>
            }

            <Modal
              open={showModalSolicitados}
              onClose={() => setShowModalSolicitados(false)}
              disableScrollLock
            >
              <Grid
                container
                sx={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -45%)',
                  width: { xs: '98vw', sm: '60vw', lg: '40vw' },
                  bgcolor: 'background.paper',
                  boxShadow: 24,
                  p: 2,
                  borderRadius: '8px',
                  maxHeight: '80%',
                  overflow: 'auto',
                }}
              >
                <Grid
                  item
                  xs={11}
                  sx={{ borderBottom: '1px solid #E6E9EC', pb: 2, mb: 2 }}
                >
                  <Typography variant='h6' sx={{ color: tenant.palette.primary.main }}>Buscar Por Solicitado</Typography>
                </Grid>
                <Grid
                  item
                  xs={1}
                  align='right'
                  sx={{ borderBottom: '1px solid #E6E9EC', pb: 2, mb: 2 }}
                >
                  <CloseRounded sx={{ cursor: 'pointer' }} onClick={() => setShowModalSolicitados(false)} />
                </Grid>

                <Grid
                  item
                  xs={12}
                >
                  <TableContainer component={Paper}>
                    <Table className={classes.table}>
                      <TableHead>
                        <TableRow>
                          <TableCell>Solicitado</TableCell>
                          <TableCell align="right">Pendientes</TableCell>
                          <TableCell align="center">Descargar</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {
                          listaUsuarios?.length > 0 && listaUsuarios?.map((usuario, index) =>
                            <TableRow sx={{ borderBottom: 1, borderColor: 'rgba(0,0,0,0.3)' }} hover key={index}>
                              <TableCell>
                                {usuario.nombre}
                              </TableCell>
                              <TableCell align="right">{usuario.cantidad_pago}</TableCell>
                              <TableCell align="center">
                                <ExcelExportModalListaCompleta
                                  key={index}
                                  index={index}
                                  nombreUsuario={usuario.nombre}
                                  dataSet={multiDataSet}
                                  _id={_id}
                                />
                              </TableCell>
                            </TableRow>
                          )}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Grid>
              </Grid>
            </Modal>
          </Grid>

          {/* main */}
          <Grid container sx={{ ...shadowContainer }}>
            <Grid item xs={12}>
              {loading && <LinearProgress />}
              <TableContainer sx={loading ? { opacity: 0.5 } : {}}>
                <Table>
                  <TableHeader
                    headers={facturasPendientesTesoreria}
                    ordenarPor={ordenarPor}
                    orden={orden}
                    setSorted={setSorted}
                    refreshTable={() => fetchData(initialState)}
                    rowCount={data?.length}
                  />
                  <TableBody>
                    {data?.length > 0
                      ?
                      data.map((pago) =>
                        <RowListadoFacturasPendientes
                          pago={pago}
                          refreshTable={() => fetchData(initialState)}
                          key={pago._id}
                          filtroTerminado={!filters.factura_pendiente}
                        />
                      )
                      : (!loading && perfil.nombre !== 'Contable Banco') ?
                        <TableRow >
                          <TableCell colSpan={12} align={'center'}>
                            <ErrorOutlineIcon />
                            <Typography>
                              No se encontraron coincidencias
                            </Typography>
                          </TableCell>
                        </TableRow>
                        : (!loading && perfil.nombre === 'Contable Banco') &&
                        <TableRow >
                          <TableCell colSpan={12} align={'center'}>
                            <ErrorOutlineIcon />
                            <Typography>
                              {`No se encontraron pendientes para ${nombreApellidoUserLogged}`}
                            </Typography>
                          </TableCell>
                        </TableRow>
                    }

                    {loading &&
                      <TableRow>
                        <TableCell colSpan={12} align={'center'}>
                          <SearchIcon />
                          <Typography> Buscando despachos...</Typography>
                        </TableCell>
                      </TableRow>
                    }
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
                    count={data?.length > 0 && Math.round(length / rowPerPage + 0.5)}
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
        </Container>
      </Page>
    </>
  )
}


