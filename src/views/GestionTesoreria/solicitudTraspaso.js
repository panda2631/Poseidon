import tenant from '@/tenants';
//REACT
import { useEffect, useState } from 'react';

//API
import { getAltoMonto, getSolicitudesTraspaso, } from '@/api';
//MATERIAL-UI
import {
  Button,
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
  Divider
} from '@mui/material';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import SaveAsRoundedIcon from '@mui/icons-material/SaveAsRounded';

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
import { gestionTesoreria, solicitudTraspaso } from '@/utils/headers';
import { LightTooltip } from '../MiGestionViewV2';
import { LoadingButton } from '@mui/lab';
import { ModalEnviarTraspaso } from '@/components/gestionTesoreria/ModalEnviarTraspaso';



const GestionTraspaso = () => {
  // CONST
  const userLogged = JSON.parse(localStorage.getItem('UserLogged'))
  //console.log(userLogged);
  let usuarioCreacion
  if ( userLogged.apellidos.length > 0){
    usuarioCreacion =  `${userLogged.nombres} ${userLogged.apellidos}`
  } else {
    usuarioCreacion = `${userLogged.nombres}`
  }
  const nombreApellidoUserLogged = usuarioCreacion
  const perfilUserLogged = userLogged.perfil.nombre
  const currentUser = JSON.parse(localStorage.UserLogged).perfil
  const pageItems = [10, 25, 50, 100];

  // HOOKS
  const [ordenarPor, setOrdenarPor] = useState('');
  const [orden, setOrden] = useState('asc');
  const [actualizarData, setActualizarData] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [solicitudes, setSolicitudes] = useState([]);
  const [solicitudesSeleccionadas, setSolicitudesSeleccionadas] = useState([]);
  const [proveedorSeleccionado, setProveedorSeleccionado] = useState("");
  const [sumarMontos, setSumarMontos] = useState(0);
  const [count, setCount] = useState(0);
  const [rowPerPage, setRowPerPage] = useState(50);
  const [page, setPage] = useState(1);

  const { perfil } = JSON.parse(localStorage.getItem('UserLogged'))

  let initialState = {}

  switch (perfil.nombre) {
    case 'Gerencia':
      initialState = {
        cliente: '',
        pendientes: true,
        considerar_todos: false,
        ejecutivo: '',
        estado: 'Pendiente',
        limit: 50,
        despacho: '',
        traspaso: '',
        factura: '',
        monto: '',
        proveedor: '',
        skip: 0,
        sort_fecha_solicitud: -1,
        dirigidoA: '',
        usuario_creacion: '',
      }
      break
    case 'Jefe contable':
      initialState = {
        cliente: '',
        pendientes: true,
        considerar_todos: false,
        ejecutivo: '',
        estado: 'Pendiente',
        limit: 50,
        despacho: '',
        traspaso: '',
        factura: '',
        monto: '',
        proveedor: '',
        skip: 0,
        sort_fecha_solicitud: -1,
        dirigidoA: '',
        usuario_creacion: '',
      }
      break
    case 'Contable Banco':
      initialState = {
        cliente: '',
        pendientes: true,
        considerar_todos: false,
        ejecutivo: '',
        estado: 'Pendiente',
        limit: 50,
        despacho: '',
        traspaso: '',
        factura: '',
        monto: '',
        proveedor: '',
        skip: 0,
        sort_fecha_solicitud: -1,
        dirigidoA: nombreApellidoUserLogged,
        usuario_creacion: '',
      }
      break
    case 'Ejecutivo':
    case 'Operaciones':
    case 'Contable':
    case 'Pedidor':
    case "Recepcionista":
    case "Naviera":
    case "Sistemas":
    case "Controller":
    case "Verifica":
    case "Revision Tecninca":
    case "Administrativo":
    case "Archivo":
    case "Facturador":
      initialState = {
        cliente: '',
        pendientes: true,
        considerar_todos: false,
        ejecutivo: '',
        estado: 'Pendiente',
        limit: 50,
        despacho: '',
        traspaso: '',
        factura: '',
        monto: '',
        proveedor: '',
        skip: 0,
        sort_fecha_solicitud: -1,
        dirigidoA: '',
        usuario_creacion: nombreApellidoUserLogged,
      }
      break
    default:
      break
  }

  const [state, setState] = useState(initialState);


  useEffect(() => {
    setIsFetching(true);
    async function actualizarDataSolicitudes() {
      const res = await getSolicitudesTraspaso(state);
      if (res.count > 0) {
        setSolicitudes(res.data);
        setCount(res.count);
        setIsFetching(false);
      } else {
        setSolicitudes([]);
        setCount(0);
        setIsFetching(false);
      }
    };
    setSolicitudesSeleccionadas([]);
    setSumarMontos(0);
    actualizarDataSolicitudes();
  }, [state]);

  useEffect(() => {
    async function actualizarSolicitudes() {
      if (actualizarData) {
        setIsFetching(true);
        const res = await getSolicitudesTraspaso(initialState);
        if (res.data.length > 0) {
          setSolicitudes(res.data);
          setCount(res.count.despachos);
        }
        setIsFetching(false);
        setActualizarData(false);
      }
    }
    actualizarSolicitudes();
  }, [actualizarData, initialState]);


  //FUNCIONES
  async function cargarSolicitudes(flag = true) {
    setIsFetching(flag && true);
    const res = await getSolicitudesTraspaso(state);
    if (!res?.data[0]?.pagar) {
      setSolicitudes([]);
      setCount(0);
      setIsFetching(flag && false);
    } else if (res.data.length > 0) {
      setSolicitudes(res.data);
      setCount(res.count);
      setIsFetching(false);
    }
  };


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


  const handleChangeConsiderar = e => {
    if (e.target.name === 'pendientes' && e.target.checked) {
      setState(oldState => ({
        ...oldState,
        pendientes: true,
        considerar_todos: !e.target.checked,
        estado: 'Pendiente',
        skip: 0,
      }));
    } else if (e.target.name === 'considerar_todos' && e.target.checked) {
      setState(oldState => ({
        ...oldState,
        pendientes: false,
        considerar_todos: true,
        estado: '',
        skip: 0,
      }));
    }
  };


  return (
    <>
    <Page title={"GestiÃ³n TesorerÃ­a | ${tenant?.texts?.appName || 'Agencia'}"}>
      <Container maxWidth='xl' >
        <Grid container sx={{ ...shadowContainer, pb: 2, pl: 2 }}  >
          <Grid item xs={12} sx={{ mb: 2 }}>
            <Typography sx={{ fontWeight: 'bold' }}>
              Listado de Traspasos
            </Typography>
          </Grid>



          <Grid container>
            <Grid item xs={12} sm='auto'>
              <Typography fontSize={14}>Filtrar por: </Typography>
            </Grid>
            <Grid item xs={12} sm={10} md={4} pl={{ xs: 0, sm: 2 }} textAlign={{ xs: 'center', sm: 'left' }}>
              <FormControlLabel
                label='Todos'
                control={
                  <Checkbox
                    name='considerar_todos'
                    color='primary'
                    checked={state.considerar_todos}
                    onChange={handleChangeConsiderar}
                    sx={{ p: 0 }}
                  />
                }
                sx={{ mr: 3, mt: { xs: 2, sm: 0 } }}
              />

              <FormControlLabel
                label={perfilUserLogged === 'Gerencia' ? 'Pendientes' : 'Mis Pendientes'}
                control={
                  <Checkbox
                    name='pendientes'
                    color='primary'
                    checked={state.pendientes}
                    onChange={handleChangeConsiderar}
                    sx={{ p: 0 }}
                  />
                }
                sx={{ mr: 3, mt: { xs: 2, sm: 0 } }}
              />

            </Grid>

            <BuscarPorTraspaso setState={setState} state={state} />
          </Grid>

          <Grid item xs={12}>
            <Divider sx={{ my: 2 }} />
          </Grid>

          <Grid item xs={12} md={12} textAlign={{ xs: 'center', md: 'center' }} mt={{ xs: 4, md: 0 }}>
            <CrearSolicitudTraspaso setActualizarData={setActualizarData} cargarSolicitudes={cargarSolicitudes} />
            <a href='./traspasos/facturas'>
              <LightTooltip title='Enviar pago traspaso'>
                <LoadingButton
                  variant='contained'
                  color='primary'
                  sx={{ height: 40, ml: 2 }}
                  // loading={loadingPagado}
                  loadingPosition='start'
                  startIcon={<SaveAsRoundedIcon />}
                >
                  ENVIAR PAGOS TRASPASO
                </LoadingButton>
              </LightTooltip>
            </a>
          </Grid>
        </Grid>

        {/* main */}
        <Grid container sx={{ ...shadowContainer }} style={{ padding: 0 }}>
          <Grid item xs={12} >
            {isFetching && <LinearProgress />}

            {/* {solicitudesSeleccionadas.length > 0 &&
              <Grid container sx={{ backgroundColor: '#C8FACD', mb: 1, p: 1, borderRadius: '8px' }}>
                <Grid item xs={6} my="auto">
                  <Typography sx={{ ml: 4, fontSize: 14, display: 'inline' }}>
                    {solicitudesSeleccionadas.length} Seleccionado{solicitudesSeleccionadas.length > 1 && "s"}
                  </Typography>
                  <Typography sx={{ ml: 4, fontSize: 14, display: 'inline' }}>
                    Total Montos: $ {sumarMontos.toLocaleString()}
                  </Typography>
                </Grid>
                <ModalEnviarTraspaso 
                  solicitudesSeleccionadas={solicitudesSeleccionadas}
                  sumarMontos={sumarMontos}
                  fetchData={cargarSolicitudes} />
              </Grid>
            } */}
            <TableContainer sx={{ p: 0.5 }}>
              <Table stickyHeader sx={isFetching ? { opacity: 0.5 } : {}}>
                <TableHeader
                  headers={solicitudTraspaso}
                  ordenarPor={ordenarPor}
                  orden={orden}
                  setSorted={setSorted}
                  refreshTable={() => cargarSolicitudes(true)}
                />
                <TableBody>
                  {solicitudes?.length > 0
                    ?
                    solicitudes.map((solicitud, i) =>
                      <RowListadoTraspaso
                        gestionTesoreria={gestionTesoreria}
                        pago={solicitud}
                        setActualizarData={setActualizarData}
                        key={solicitud._id} setState={setState}
                        currentUser={currentUser}
                        cargarSolicitudes={cargarSolicitudes}
                        setSolicitudesSeleccionadas={setSolicitudesSeleccionadas}
                        solicitudesSeleccionadas={solicitudesSeleccionadas}
                        proveedorSeleccionado={proveedorSeleccionado}
                        setProveedorSeleccionado={setProveedorSeleccionado}
                        setSumarMontos={setSumarMontos}
                        sumarMontos={sumarMontos}
                      />
                    )
                    :
                    <TableRow>
                      <TableCell colSpan={12} align={'center'}>
                        <ErrorOutlineIcon />
                        <Typography >No se encontraron coincidencias</Typography>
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
      </Container>
    </Page >
    </>
  );
};

export default GestionTraspaso;



