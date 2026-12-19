import tenant from '@/tenants';
//REACT
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

//API
import { getAltoMonto, getSolicitudesPagos, getPagosDuplicados } from '@/api';
//MATERIAL-UI
import {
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

//COMPONENTES
import { shadowContainer } from '@/components/containerStyle';
import Page from '@/components/Page';
import BuscarPor from '@/components/gestionTesoreria/BuscarPor';
import TableHeader from '@/components/HeaderTable';
import CrearSolicitud from '@/components/gestionTesoreria/CrearSolicitud';
import RowListadoPago from '@/components/gestionTesoreria/RowListadoPago';
// import SnackBarTesoreria from '@/components/gestionTesoreria/SnackbarTesoreria'
// import ListaNotificacionesTesoreria from '@/components/gestionTesoreria/ListaNotificacionesTesoreria'

//COMPLEMENTOS
import { timedSwal } from '@/helpers/swalHelpers';
import { gestionTesoreria, solicitudPago } from '@/utils/headers';



const GestionTesoreria = () => {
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
  const [count, setCount] = useState(0);
  const [rowPerPage, setRowPerPage] = useState(50);
  const [page, setPage] = useState(1);
  const [isValidateAltoMonto, setIsValidateAltoMonto] = useState(false);
  const [actualizarNotificaciones, setActualizarNotificaciones] = useState(false)
  const { id_duplicado: idDuplicadoParams } = useParams()

  const { perfil } = JSON.parse(localStorage.getItem('UserLogged'))

  let initialState = {}

  switch (perfil.nombre) {
    case 'Gerencia':
      initialState = {
        cliente: '',
        considerar_inscritos: false,
        considerar_pagados: false,
        considerar_pendientes: true,
        considerar_procesando: false,
        considerar_todos: false,
        ejecutivo: '',
        estado: 'Pendiente',
        habilitado: true,
        limit: 50,
        numero_despacho: '',
        num_comp_egreso: '',
        num_factura: '',
        monto_total: '',
        fecha_solicitud_desde: '',
        fecha_solicitud_hasta: '',
        skip: 0,
        sort_fecha_solicitud: -1,
        dirigidoA: '',
        usuario_creacion: '',
        id_duplicado: idDuplicadoParams ?? '',
      }
      break
    case 'Jefe contable':
      initialState = {
        cliente: '',
        considerar_inscritos: false,
        considerar_pagados: false,
        considerar_pendientes: true,
        considerar_procesando: false,
        considerar_todos: false,
        ejecutivo: '',
        estado: 'Pendiente',
        habilitado: true,
        limit: 50,
        numero_despacho: '',
        num_comp_egreso: '',
        num_factura: '',
        monto_total: '',
        fecha_solicitud_desde: '',
        fecha_solicitud_hasta: '',
        skip: 0,
        sort_fecha_solicitud: -1,
        dirigidoA: '',
        usuario_creacion: '',
        id_duplicado: idDuplicadoParams ?? '',
      }
      break
    case 'Contable Banco':
      initialState = {
        cliente: '',
        considerar_inscritos: false,
        considerar_pagados: false,
        considerar_pendientes: true,
        considerar_procesando: false,
        considerar_todos: false,
        ejecutivo: '',
        estado: 'Pendiente',
        habilitado: true,
        limit: 50,
        numero_despacho: '',
        num_comp_egreso: '',
        num_factura: '',
        monto_total: '',
        fecha_solicitud_desde: '',
        fecha_solicitud_hasta: '',
        skip: 0,
        sort_fecha_solicitud: -1,
        dirigidoA: nombreApellidoUserLogged,
        usuario_creacion: '',
        id_duplicado: idDuplicadoParams ?? '',
      }
      break
    case 'Ejecutivo':
    case 'Operaciones':
    case 'Contable':
    case'Pedidor':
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
        considerar_inscritos: false,
        considerar_pagados: false,
        considerar_pendientes: true,
        considerar_procesando: false,
        considerar_todos: false,
        ejecutivo: '',
        estado: 'Pendiente',
        habilitado: true,
        limit: 50,
        numero_despacho: '',
        num_comp_egreso: '',
        num_factura: '',
        monto_total: '',
        fecha_solicitud_desde: '',
        fecha_solicitud_hasta: '',
        skip: 0,
        sort_fecha_solicitud: -1,
        dirigidoA: '',
        usuario_creacion: nombreApellidoUserLogged,
        id_duplicado: idDuplicadoParams ?? '',
      }
      break
    default:
      break
  }

  const [state, setState] = useState(initialState);

  useEffect(() => {
    if (idDuplicadoParams) {
       buscarDuplicado()
    }
 }, [idDuplicadoParams])

 async function buscarDuplicado() {
  setIsFetching(true);
  const params = {
     id_duplicado: state.id_duplicado
  }

  const res = await getPagosDuplicados(params)
  if (res.data.status === 200) {
     const data = res.data.data[0]
     if (data) setSolicitudes(res.data);
     else setSolicitudes([]);

     setSolicitudes(res.data);
     setCount(res.count);
     setIsFetching(false);
  }
}

  useEffect(() => {
    setIsFetching(true);
    async function actualizarDataSolicitudes() {
      const res = await getSolicitudesPagos(state);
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
    actualizarDataSolicitudes();
  }, [state]);


  useEffect(() => {
    const getValidacionAltoMonto = async () => {
      const data = await getAltoMonto({ nombre: nombreApellidoUserLogged });
      try {
        if (data?.data.altoMonto === true) {
          setIsValidateAltoMonto(true);
        }
      } catch (error) {
        timedSwal('error', 'API Alto monto Inscribir', error.response)
      }
    }
    //get despachos
    getValidacionAltoMonto();

  }, []);


  useEffect(() => {
    async function actualizarSolicitudes() {
      if (actualizarData) {
        setIsFetching(true);
        const res = await getSolicitudesPagos(initialState);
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
    const res = await getSolicitudesPagos(state);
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
    if (e.target.name === 'considerar_pendientes' && e.target.checked) {
      setState(oldState => ({
        ...oldState,
        considerar_inscritos: false,
        considerar_pagados: false,
        considerar_pendientes: true,
        considerar_procesando: false,
        considerar_todos: !e.target.checked,
        estado: 'Pendiente',
        habilitado: true,
        skip: 0,
      }));
    } else if (e.target.name === 'considerar_inscritos' && e.target.checked) {
      setState(oldState => ({
        ...oldState,
        considerar_inscritos: true,
        considerar_pagados: false,
        considerar_pendientes: false,
        considerar_procesando: false,
        considerar_todos: !e.target.checked,
        estado: 'Inscrito',
        habilitado: true,
        skip: 0,
      }));
    } else if (e.target.name === 'considerar_pagados' && e.target.checked) {
      setState(oldState => ({
        ...oldState,
        considerar_inscritos: false,
        considerar_pagados: true,
        considerar_pendientes: false,
        considerar_procesando: false,
        considerar_todos: false,
        estado: 'Pagado',
        habilitado: true,
        skip: 0,
      }));
    } else if (e.target.name === 'considerar_todos' && e.target.checked) {
      setState(oldState => ({
        ...oldState,
        considerar_inscritos: false,
        considerar_pagados: false,
        considerar_pendientes: false,
        considerar_procesando: false,
        considerar_todos: true,
        estado: '',
        habilitado: true,
        skip: 0,
      }));
    } else if (e.target.name === 'considerar_procesando' && e.target.checked) {
      setState(oldState => ({
        ...oldState,
        considerar_inscritos: false,
        considerar_pagados: true,
        considerar_pendientes: false,
        considerar_procesando: true,
        considerar_todos: false,
        estado: 'Procesando',
        habilitado: true,
        skip: 0,
      }));
    } else if (e.target.name === 'habilitado' && e.target.checked) {
      setState(oldState => ({
        ...oldState,
        considerar_inscritos: false,
        considerar_pagados: false,
        considerar_pendientes: false,
        considerar_procesando: false,
        considerar_todos: false,
        estado: '',
        habilitado: false,
        skip: 0,
      }));
    }
  };

  return (
    <Page title={`GestiÃ³n TesorerÃ­a | ${tenant?.texts?.appName || 'Agencia'}`}>
      <Container maxWidth='xl' >
        <Grid container sx={{ ...shadowContainer, pb: 2, pl: 2 }}  >
          <Grid item xs={12} sx={{ mb: 2 }}>
            <Typography sx={{ fontWeight: 'bold' }}>
              Solicitud de Pago
            </Typography>
          </Grid>
          <BuscarPor setState={setState} state={state} />

          <Grid item xs={12}>
            <Divider sx={{ my: 2 }} />
          </Grid>

          <Grid item xs={12} sm='auto'>
            <Typography fontSize={14}>Filtrar por: </Typography>
          </Grid>
          <Grid item xs={12} sm={10} md={8} pl={{ xs: 0, sm: 2 }} textAlign={{ xs: 'center', sm: 'left' }}>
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
                  name='considerar_pendientes'
                  color='primary'
                  checked={state.considerar_pendientes}
                  onChange={handleChangeConsiderar}
                  sx={{ p: 0 }}
                />
              }
              sx={{ mr: 3, mt: { xs: 2, sm: 0 } }}
            />

            {
              userLogged?.perfil?.nombre === 'Contable Banco' || userLogged?.perfil?.nombre === 'Gerencia' ?
                <>
                  <FormControlLabel
                    label='Agregados'
                    control={
                      <Checkbox
                        name='considerar_inscritos'
                        color='primary'
                        checked={state.considerar_inscritos}
                        onChange={handleChangeConsiderar}
                        sx={{ p: 0 }}
                      />
                    }
                    sx={{ mr: 3, mt: { xs: 2, sm: 0 } }}
                  />

                  <FormControlLabel
                    label='Autorizados'
                    control={
                      <Checkbox
                        name='considerar_pagados'
                        color='primary'
                        checked={state.considerar_pagados}
                        onChange={handleChangeConsiderar}
                        sx={{ p: 0 }}
                      />
                    }
                    sx={{ mr: 3, mt: { xs: 2, sm: 0 } }}
                  />

                  <FormControlLabel
                    label='Anulados'
                    control={
                      <Checkbox
                        name='habilitado'
                        color='primary'
                        checked={!state.habilitado}
                        onChange={handleChangeConsiderar}
                        sx={{ p: 0 }}
                      />
                    }
                    sx={{ mt: { xs: 2, sm: 0 } }}
                  />
                </>
                :
                <> </>
            }
          </Grid>

          <Grid item xs={12} md={3} textAlign={{ xs: 'center', md: 'right' }} mt={{ xs: 4, md: 0 }}>
            <CrearSolicitud setActualizarData={setActualizarData} cargarSolicitudes={cargarSolicitudes} />
          </Grid>
        </Grid>

        {/* main */}
        <Grid container sx={{ ...shadowContainer }} style={{ padding: 0 }}>
          <Grid item xs={12} >
            {isFetching && <LinearProgress />}

            <TableContainer>
              <Table sx={isFetching && { opacity: 0.5}}>
                <TableHeader
                  headers={
                    perfilUserLogged === 'Contable Banco' || perfilUserLogged === 'Gerencia' || perfilUserLogged === 'Ejecutivo'
                      ? gestionTesoreria
                      : solicitudPago
                  }
                  ordenarPor={ordenarPor}
                  orden={orden}
                  setSorted={setSorted}
                  refreshTable={() => cargarSolicitudes(true)}
                />
                <TableBody>
                  {solicitudes?.length > 0
                    ?
                    solicitudes.map((solicitud, i) =>
                      <RowListadoPago
                        gestionTesoreria={gestionTesoreria}
                        pago={solicitud}
                        setActualizarData={setActualizarData}
                        key={i} setState={setState}
                        isValidateAltoMonto={isValidateAltoMonto}
                        setIsValidateAltoMonto={setIsValidateAltoMonto}
                        currentUser={currentUser}
                        cargarSolicitudes={cargarSolicitudes}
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
  );
};

export default GestionTesoreria;



