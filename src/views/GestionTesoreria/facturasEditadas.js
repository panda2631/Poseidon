import tenant from '@/tenants';
//React
import { useEffect, useState } from 'react';

//Api - conexiones
import { getSolicitudesEditadasPagos } from '@/api';

//Material-ui
import {
   FormControl,
   LinearProgress,
   MenuItem,
   Pagination,
   Select,
   TableCell,
   TableRow,
   Container,
   Grid,
   Typography,
   FormControlLabel,
   Checkbox,
   Table,
   TableContainer,
   TableBody,
   Divider
} from '@mui/material';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

//Componentes
import { LightTooltip } from '../MiGestionViewV2';
import { shadowContainer } from '@/components/containerStyle';
import Page from '@/components/Page';
import BuscarPor from '@/components/gestionTesoreria/BuscarPor';
import TableHeader from '@/components/HeaderTable';
import LoadingScreen from '@/components/LoadingScreen';
// import SnackBarTesoreria from '@/components/gestionTesoreria/SnackbarTesoreria'

//Complementos
import { tesoreriaFacturasEditadas } from '@/utils/headers';
import RowListadoFacturasEditadas from '@/components/gestionTesoreria/RowListadoFacturasEditadas';


const FacturasEditadas = () => {
   // CONST
   const { nombres, apellidos } = JSON.parse(localStorage.getItem('UserLogged'))
   const nombreApellidoUserLogged = `${nombres} ${apellidos}`

   // HOOKS
   const [ordenarPor, setOrdenarPor] = useState('');
   const [orden, setOrden] = useState('asc');
   const [numeroDespacho, setNumeroDespacho] = useState(undefined);
   const [actualizarData, setActualizarData] = useState(false);
   const [fetching, setFetching] = useState(false);
   const [solicitudes, setSolicitudes] = useState([]);
   const [count, setCount] = useState(0);
   const pageItems = [10, 25, 50, 100];
   const [rowPerPage, setRowPerPage] = useState(50);
   const [page, setPage] = useState(1);
   const [isLoading] = useState(false);
   const [isFetching, setIsFetching] = useState(false);

   const [state, setState] = useState({
      estado_revicion: 'Pendiente',
      limit: 50,
      skip: 0,
      rowsPerPage: 50,
      paginaActual: 0,
      sort_fecha_solicitud: -1
   });

   useEffect(() => {
      setIsFetching(true);
      async function cargarSolicitudes() {
         const res = await getSolicitudesEditadasPagos(state);
         if (res.data.length > 0) {
            setSolicitudes(res.data);
            setCount(res.count);
            setIsFetching(false);
         } else {
            setSolicitudes([]);
            setCount(0);
            setIsFetching(false);
         }
      };
      cargarSolicitudes();
   }, [state]);


   useEffect(() => {
      async function actualizarSolicitudes() {
         if (actualizarData) {
            setFetching(true);
            const defaultState = {
               numeroDespacho: undefined,
               cliente: undefined,
               ejecutivo: undefined,
               limit: 50,
               skip: 0,
               rowsPerPage: 50,
               paginaActual: 0,
               sort_fecha_solicitud: -1,
               estado_revicion: state.estado_revicion,
            }
            const res = await getSolicitudesEditadasPagos(defaultState);
            if (res.data.length > 0) {
               setSolicitudes(res.data);
               setCount(res.count);
               setFetching(false);
               setActualizarData(false);
            } else {
               setSolicitudes([]);
               setCount(0);
               setFetching(false);
               setActualizarData(false);
            }
            setState(defaultState)
         }
      }
      actualizarSolicitudes();
   }, [actualizarData]);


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


   const handleChangeRowPerPage = (event) => {
      setRowPerPage(event.target.value);
      setPage(1)
      setState({
         ...state,
         limit: event.target.value,
         skip: 0,
      });
   };


   const handleChangePage = (_, value) => {
      setPage(value);
      setState((state) => ({
         ...state,
         limit: value * rowPerPage,
         skip: value * rowPerPage - rowPerPage,
      }));
   };


   function handleChangeConsiderar(e) {
      if (e.target.name === 'no_revisado' && e.target.checked) {
         setState(oldState => ({
            ...oldState,
            estado_revicion: 'Pendiente',
            paginaActual: 0,
            skip: 0,
         }));
      } else if (e.target.name === 'revisado' && e.target.checked) {
         setState(oldState => ({
            ...oldState,
            estado_revicion: 'Aprobado',
            paginaActual: 0,
            skip: 0,
         }));
      }
   }


   function handleBuscarDespacho() {
      setState(oldState => ({
         ...oldState,
         numero_despacho: numeroDespacho,
         paginaActual: 0,
         skip: 0,
         limit: oldState.rowsPerPage,
         buscar: true,
         busqueda_sigat: true,
         considerar_entregados: false,
         considerar_sin_eta: false,
         considerar_anulados: false,
         considerar_aprobados: false,
         considerar_pendientes: false,
         considerar_todos: true,
      }));
   };


   function pressEnter(event) {
      if (event.keyCode === 13) handleBuscarDespacho();
   };


   if (isLoading === true) return <LoadingScreen />;

   return (
      <Page title={"Facturas pendientes de revisiÃ³n | ${tenant?.texts?.appName || 'Agencia'}"}>
         <Container maxWidth='xl'>
            <Grid container sx={{ ...shadowContainer }}>
               <Grid item xs={12} sx={{ mb: 2 }}>
                  <Typography sx={{ fontWeight: 'bold' }}>
                     Facturas pendientes de revisiÃ³n
                  </Typography>
                  {/* <SnackBarTesoreria
                     setActualizarNotificaciones={setActualizarNotificaciones}
                     nombreUsuario={nombreApellidoUserLogged}
                  /> */}
               </Grid>

               <Grid container>
                  <BuscarPor setState={setState} state={state} />

                  <Grid item xs={12}>
                     <Divider sx={{ my: 2 }} />
                  </Grid>

                  <Grid item xs={1}>
                     <Typography fontSize={14}>Filtrar por: </Typography>
                  </Grid>
                  <Grid item xs={3}>
                     <FormControlLabel
                        label='No Revisado'
                        control={
                           <Checkbox
                              name='no_revisado'
                              color='primary'
                              checked={state.estado_revicion === "Pendiente" ? true : false}
                              onChange={handleChangeConsiderar}
                           />
                        }
                     />
                     <FormControlLabel
                        label='Revisado'
                        control={
                           <Checkbox
                              name='revisado'
                              color='primary'
                              checked={state.estado_revicion === "Aprobado" ? true : false}
                              onChange={handleChangeConsiderar}
                           />
                        }
                     />
                  </Grid>
                  <Grid item xs={5} align='right'>
                     {/* <ListaNotificacionesTesoreria actualizarNotificaciones={actualizarNotificaciones} nombreUsuario={nombreApellidoUserLogged} /> */}
                  </Grid>
               </Grid>
            </Grid>

            {/* main */}
            <Grid container sx={{ ...shadowContainer }}>
               <Grid item xs={12}>
                  {isFetching && <LinearProgress />}
                 
                  <TableContainer sx={isFetching ? { opacity: 0.5 } : {}}>
                     <Table>
                        <TableHeader
                           headers={tesoreriaFacturasEditadas}
                           ordenarPor={ordenarPor}
                           orden={orden}
                           setSorted={setSorted}
                           refreshTable={() => setActualizarData(true)}
                        />
                        <TableBody>
                           {solicitudes?.length > 0
                              ?
                              solicitudes.map((solicitud) =>
                                 <RowListadoFacturasEditadas
                                    pago={solicitud}
                                    key={solicitud._id}
                                    tipoRow={'facturasEditadas'}
                                    setActualizarData={setActualizarData}
                                 />
                              )
                              :
                              <TableRow>
                                 <TableCell colSpan={12} align={'center'} height={'200vh'}>
                                    <ErrorOutlineIcon />
                                    <Typography >
                                       No se encontraron coincidencias
                                    </Typography>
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
                           count={solicitudes?.length > 0 ? Math.round(count / rowPerPage + 0.5) : 0}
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
   );
};

export default FacturasEditadas;


