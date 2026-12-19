import tenant from '@/tenants';
//REACT
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

//API
import { getAltoMonto, getSolicitudesPagos, getPagosDuplicados } from '@/api';
//MATERIAL-UI
import {
  Container,
  FormControl,
  Grid,
  LinearProgress,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableContainer,
  TableRow,
  TableCell,
  Typography,
} from '@mui/material';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

//COMPONENTES
import { shadowContainer } from '@/components/containerStyle';
import Page from '@/components/Page';
import TableHeader from '@/components/HeaderTable';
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
  const nombreApellidoUserLogged = `${userLogged.nombres} ${userLogged.apellidos}`
  const perfilUserLogged = userLogged.perfil.nombre
  const currentUser = JSON.parse(localStorage.UserLogged).perfil
  const pageItems = [10, 25, 50, 100];

  // HOOKS
  const [ordenarPor, setOrdenarPor] = useState('');
  const [orden, setOrden] = useState('asc');
  const [actualizarData, setActualizarData] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [solicitudes, setSolicitudes] = useState([]);
  const [count, setCount] = useState(undefined);
  const [rowPerPage, setRowPerPage] = useState(50);
  const [page, setPage] = useState(1);
  const [isValidateAltoMonto, setIsValidateAltoMonto] = useState(false);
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

  return (
    <Page title={"GestiÃ³n TesorerÃ­a | ${tenant?.texts?.appName || 'Agencia'}"}>
      <Container maxWidth='xl' >
        <Grid container sx={{ ...shadowContainer, pb: 2, pl: 2 }}  >
          <Grid item xs={12} sx={{ mb: 2 }}>
            <Typography sx={{ fontWeight: 'bold' }}>
              Estas consultando el siguiente pago
            </Typography>
          </Grid>
        </Grid>

        {/* main */}
        <Grid container sx={{ ...shadowContainer }} style={{ padding: 0 }}>
          <Grid item xs={12} >
            {isFetching && <LinearProgress />}

            <TableContainer sx={{ p: 0.5 }}>
              <Table sx={isFetching && { opacity: 0.5 }}>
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
              </Grid>
            </TableContainer>
          </Grid>
        </Grid>
      </Container>
    </Page >
  );
};

export default GestionTesoreria;


