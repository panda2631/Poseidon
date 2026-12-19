import tenant from '@/tenants';
//React
import { useEffect, useState } from 'react';

//Api - conexiones
import { getConfirmacionesPagos } from '@/api';
import clienteAxios, { cloudEndpoint } from '@/config/axios';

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
import LoadingButton from '@mui/lab/LoadingButton';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import SaveAsRoundedIcon from '@mui/icons-material/SaveAsRounded';
import ActualizarSolicitudEgresoManual from '@/components/gestionTesoreria/ActualizarSolicitudEgresoManual';

//Componentes
import { LightTooltip } from '../MiGestionViewV2';
import { shadowContainer } from '@/components/containerStyle';
import Page from '@/components/Page';
import BuscarPor from '@/components/gestionTesoreria/BuscarPor';
import TableHeader from '@/components/HeaderTable';
import LoadingScreen from '@/components/LoadingScreen';
import RowListadoPago from '@/components/gestionTesoreria/RowListadoPago';
// import SnackBarTesoreria from '@/components/gestionTesoreria/SnackbarTesoreria'

//Complementos
import { tesoreriaConfirmarPago, tesoreriaConfirmarPagoNoAutorizado } from '@/utils/headers';
import Swal from 'sweetalert2';


const ConfirmarPagado = () => {
   // CONST
   const { nombres, apellidos } = JSON.parse(localStorage.getItem('UserLogged'))
   const nombreApellidoUserLogged = `${nombres} ${apellidos}`
   const nombreUsuarioLogeado = `${nombres} ${apellidos}`

   // HOOKS
   const [ordenarPor, setOrdenarPor] = useState('');
   const [orden, setOrden] = useState('asc');
   const [numeroDespacho, setNumeroDespacho] = useState(undefined);
   const [actualizarData, setActualizarData] = useState(false);
   const [fetching, setFetching] = useState(false);
   const [solicitudes, setSolicitudes] = useState([]);
   const [count, setCount] = useState(undefined);
   const [countsPagos, setCountsPagos] = useState({ count_pedro: 0, count_angela: 0, count_ramon: 0, count_francisca: 0, count_arnoldo: 0 });
   const [solicitudesSeleccionadas, setSolicitudesSeleccionadas] = useState([]);
   const [loadingPagado, setLoadingPagado] = useState(false);
   const pageItems = [10, 25, 50, 100];
   const [rowPerPage, setRowPerPage] = useState(50);
   const [page, setPage] = useState(1);
   const [sumarMontos, setSumarMontos] = useState(0)
   const [isLoading] = useState(false);
   const [isFetching, setIsFetching] = useState(false);
   const [actualizarNotificaciones, setActualizarNotificaciones] = useState(false)

   const [state, setState] = useState({
      limit: 50,
      skip: 0,
      rowsPerPage: 50,
      paginaActual: 0,
      sort_fecha_solicitud: -1,
      considerar_pedro: true,
      considerar_ramon: false,
      considerar_angela: false,
      considerar_arnoldo: false,
      considerar_francisca: false,
      idFilter: 'ph',
      dirigidoA: 'PEDRO HUAIQUIL'
   });


   useEffect(() => {
      setSolicitudesSeleccionadas([])
      setSumarMontos(0)
   }, [state.dirigidoA]);

   useEffect(() => {
      setIsFetching(true);
      async function cargarSolicitudes() {
         const res = await getConfirmacionesPagos(state);
         if (res.data?.length > 0) {
            setSolicitudes(res.data);
            //console.log(res)
            setCount(res.count);
            setCountsPagos({ count_pedro: res.count_pedro, count_angela: res.count_angela, count_ramon: res.count_ramon, count_francisca: res.count_francisca, count_arnoldo: res.count_arnoldo });
            setIsFetching(false);
         } else {
            setSolicitudes([]);
            //console.log(res)
            setCount(res.count);
            setCountsPagos({ count_pedro: res.count_pedro, count_angela: res.count_angela, count_ramon: res.count_ramon, count_francisca: res.count_francisca, count_arnoldo: res.count_arnoldo });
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
               idFilter: state.idFilter,
               considerar_ramon: state.considerar_ramon,
               considerar_pedro: state.considerar_pedro,
               limit: 50,
               skip: 0,
               rowsPerPage: 50,
               paginaActual: 0,
               sort_fecha_solicitud: -1,
               estado: state.estado,
               considerar_francisca: state.considerar_francisca,
               considerar_angela: state.considerar_angela,
               considerar_arnoldo: state.considerar_arnoldo,
               dirigidoA: state.dirigidoA
            }
            const res = await getConfirmacionesPagos(defaultState);
            if (res.data.length > 0) {
               //console.log(res)
               setSolicitudes(res.data);
               setCount(res.count.despachos);
               setCountsPagos({ count_pedro: res.count_pedro, count_angela: res.count_angela, count_ramon: res.count_ramon, count_francisca: res.count_francisca, count_arnoldo: res.count_arnoldo });
               setFetching(false);
               setActualizarData(false);
            } else {
               //console.log(res)
               setSolicitudes([]);
               setCount(0);
               setCountsPagos({ count_pedro: res.count_pedro, count_angela: res.count_angela, count_ramon: res.count_ramon, count_francisca: res.count_francisca, count_arnoldo: res.count_arnoldo });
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


   function handleChangeFiltro(name, value) {
      if (name === 'numero_despacho' && value.length < 1) {
         setState(oldState => ({
            ...oldState,
            numero_despacho: undefined,
            buscar: true,
            busqueda_sigat: true,
            considerar_todos: true,
            considerar_pendientes: false,
            considerar_inscritos: false,
            considerar_pagados: false,
         }));
      } else if (name === 'numero_despacho' && value.length > 0) {
         setNumeroDespacho(value);
      } else {
         setState(oldState => ({
            ...oldState,
            [name]: value,
            paginaActual: 0,
            skip: 0,
            limit: oldState.rowsPerPage,
            buscar: true,
            busqueda_sigat: true,
            considerar_todos: true,
            considerar_pendientes: false,
            considerar_inscritos: false,
            considerar_pagados: false,
         }));
      }
   };


   function handleChangeConsiderar(e) {
      if (e.target.name === 'considerar_no_pagados' && e.target.checked) {
         setState(oldState => ({
            ...oldState,
            estado: 'Agregado',
            idFilter: 'np',
            considerar_no_pagados: true,
            considerar_pagados: false,
            agr_manual: false,
            traspaso: false,
            paginaActual: 0,
            skip: 0,
         }));
      } else if (e.target.name === 'considerar_pagados' && e.target.checked) {
         setState(oldState => ({
            ...oldState,
            estado: 'Autorizado',
            idFilter: 'p',
            considerar_no_pagados: false,
            considerar_pagados: true,
            agr_manual: false,
            traspaso: false,
            paginaActual: 0,
            skip: 0,
         }));
      } else if (e.target.name === 'agr_manual' && e.target.checked) {
         setState(oldState => ({
            ...oldState,
            estado: 'Agr. Manual',
            idFilter: 'am',
            considerar_no_pagados: false,
            considerar_pagados: false,
            agr_manual: true,
            traspaso: false,
            paginaActual: 0,
            skip: 0,
         }));
      } else if (e.target.name === 'traspaso' && e.target.checked) {
         setState(oldState => ({
            ...oldState,
            estado: '',
            idFilter: 't',
            considerar_no_pagados: false,
            considerar_pagados: false,
            agr_manual: false,
            traspaso: true,
            paginaActual: 0,
            skip: 0,
         }));
      }
   }

   const handleSelectAll = (checked) => {
      const items = Array.isArray(solicitudes) ? solicitudes : [];

      if (!checked) {
         setSumarMontos(0);
         setSolicitudesSeleccionadas([]);
         return;
      }

      // cuando checked = true: seleccionamos todo
      const solicitudesFiltradas = items.map(s => s._id);
      const total = items.reduce(
         (acc, s) => acc + Number(s.monto_total ?? s.monto ?? 0),
         0
      );

      setSumarMontos(total);
      setSolicitudesSeleccionadas(solicitudesFiltradas);
   };


   function handleChangeConsiderarPorContable(e) {
      if (e.target.name === 'dirigido_pedro' && e.target.checked) {
         setState(oldState => ({
            ...oldState,
            dirigidoA: 'PEDRO HUAIQUIL',
            considerar_pedro: true,
            considerar_angela: false,
            considerar_ramon: false,
            considerar_arnoldo: false,
            considerar_francisca: false,
            idFilter: 'ph',
            paginaActual: 0,
            skip: 0,
         }));
      } else if (e.target.name === 'dirigido_angela' && e.target.checked) {
         setState(oldState => ({
            ...oldState,
            dirigidoA: 'ANGELA MELO',
            considerar_pedro: false,
            considerar_angela: true,
            considerar_ramon: false,
            considerar_arnoldo: false,
            considerar_francisca: false,
            idFilter: 'am',
            paginaActual: 0,
            skip: 0,
         }));
      } else if (e.target.name === 'dirigido_francisca' && e.target.checked) {
         setState(oldState => ({
            ...oldState,
            dirigidoA: 'FRANCISCA GODOY',
            considerar_pedro: false,
            considerar_angela: false,
            considerar_ramon: false,
            considerar_arnoldo: false,
            considerar_francisca: true,
            idFilter: 'fg',
            paginaActual: 0,
            skip: 0,
         }));
      } else if (e.target.name === 'dirigido_ramon' && e.target.checked) {
         setState(oldState => ({
            ...oldState,
            dirigidoA: 'RAMON BRIZUELA',
            considerar_pedro: false,
            considerar_angela: false,
            considerar_ramon: true,
            considerar_arnoldo: false,
            considerar_francisca: false,
            idFilter: 'rb',
            paginaActual: 0,
            skip: 0,
         }));
      } else if (e.target.name === 'dirigido_arnoldo' && e.target.checked) {
         setState(oldState => ({
            ...oldState,
            dirigidoA: 'ARNOLDO PINO',
            considerar_pedro: false,
            considerar_angela: false,
            considerar_ramon: false,
            considerar_arnoldo: true,
            considerar_francisca: false,
            idFilter: 'ap',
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
         considerar_pedro: false,
         considerar_angela: false,
         considerar_ramon: false,
         considerar_arnoldo: false,
         considerar_francisca: false,
         considerar_todos: true,
      }));
   };


   function pressEnter(event) {
      if (event.keyCode === 13) handleBuscarDespacho();
   };


   async function botActivarProcesoSigad(origen) {
      try {
         if (origen && (origen === "valparaiso" || origen === "santiago")) {
            // let objRobotSigad = {
            //    name: 'Proceso_sigad',
            //    robot_admin_id: "61952bf249778dccd528a5e0"
            // };
            let objRobotSigad = {}
            if (origen === "valparaiso") {
               objRobotSigad = {
                  robot_id: "63dd2a850b3380b1a5841572",
                  name: 'Proceso_sigad_valparaiso',
                  robot_admin_id: "63d3ee5df10c100186c18d5b",
                  organizacion: "vmtesoreriavalparaiso"
               };
            } else {
               objRobotSigad = {
                  robot_id: "63dd2a840b3380b39b841556",
                  name: 'Proceso_sigad_santiago',
                  robot_admin_id: "63d3ebdbf10c100186c18d5a",
                  organizacion: "vmtesoreriasantiago"
               };
            }
            await clienteAxios.post(
               cloudEndpoint('/robots/robots/start_process'),
               objRobotSigad
            );
         } else {
            Swal.fire({
               icon: 'error',
               title: 'Error proceso de SIGAD',
               text: 'No existe un robot para ese origen.'
            })
         }
      } catch (error) {
         Swal.fire({
            icon: 'error',
            title: 'Error proceso de SIGAD',
            text: 'La ejecuciÃ³n del robot no se pudo activar. Por favor intente mÃ¡s tarde.'
         })
      }
   }

   async function enviarPagados() {
      try {
         let objSolicitudes = {
            usuario_autorizacion: nombreUsuarioLogeado,
            pagos: solicitudesSeleccionadas
         }
         const response = await clienteAxios.post(cloudEndpoint('/pagos/v2/confirmacion_pago'), objSolicitudes);

         //const response = await clienteAxios.post('pagos/confirmacion_pago', objSolicitudes);
         if (response.status === 200) {
            if (response.data.status === 404) {
               Swal.fire({
                  icon: 'warning',
                  title: 'ActualizaciÃ³n Erronea',
                  text: 'El estado de las solicitudes no se ha podido actualizar correctamente.'
               });
               return;
            } else {
               let origenes = solicitudes.filter((item) => solicitudesSeleccionadas.includes(item._id))
               let origenSantiago = origenes.some((item) => item.origen && item.origen === "santiago")
               if (origenSantiago) {
                  botActivarProcesoSigad("santiago");
               }
               let origenValparaiso = origenes.some((item) => item.origen && item.origen === "valparaiso")
               if (origenValparaiso) {
                  botActivarProcesoSigad("valparaiso");
               }
               setActualizarData(true);
               setLoadingPagado(false);
               setSolicitudesSeleccionadas([]);
               setSumarMontos(0);
            }
         } else {
            // let origenes = solicitudes.filter((item) => solicitudesSeleccionadas.includes(item._id))
            // let origenSantiago = origenes.some((item) => item.origen && item.origen === "santiago")
            // if (origenSantiago) {
            //    botActivarProcesoSigad("santiago");
            // }
            // let origenValparaiso = origenes.some((item) => item.origen && item.origen === "valparaiso")
            // if (origenValparaiso) {
            //    botActivarProcesoSigad("valparaiso");
            // }
            // botActivarProcesoSigad();
            Swal.fire({
               icon: 'error',
               title: 'Solicitud No Actualizada',
               text: 'Ocurrio un error al intentar actualizar el estado de las solicitudes. Intente nuevamente.',
            });
         }
      } catch (error) {
         Swal.fire({
            icon: 'error',
            title: 'Ocurrio un error',
            text: 'Lo sentimos, no hemos podido actualizar las solicitudes en estos momentos. Intente mÃ¡s tarde.',
         });
      }
   };

   if (isLoading === true) return <LoadingScreen />;

   return (
      <Page title={"ConfirmaciÃ³n de Pago | ${tenant?.texts?.appName || 'Agencia'}"}>
         <Container maxWidth='xl'>
            <Grid container sx={{ ...shadowContainer }}>
               <Grid item xs={12} sx={{ mb: 2 }}>
                  <Typography sx={{ fontWeight: 'bold' }}>
                     ConfirmaciÃ³n de AutorizaciÃ³n Bancaria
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
                  <Grid item xs={10}>
                     <FormControlLabel
                        label={`PEDRO HUAIQUIL (${countsPagos.count_pedro})`}
                        control={
                           <Checkbox
                              name='dirigido_pedro'
                              color='primary'
                              checked={state.considerar_pedro}
                              onChange={handleChangeConsiderarPorContable}
                           />
                        }
                     />
                     <FormControlLabel
                        label={`ANGELA MELO (${countsPagos.count_angela})`}
                        control={
                           <Checkbox
                              name='dirigido_angela'
                              color='primary'
                              checked={state.considerar_angela}
                              onChange={handleChangeConsiderarPorContable}
                           />
                        }
                     />
                     <FormControlLabel
                        label={`RAMON BRIZUELA (${countsPagos.count_ramon})`}
                        control={
                           <Checkbox
                              name='dirigido_ramon'
                              color='primary'
                              checked={state.considerar_ramon}
                              onChange={handleChangeConsiderarPorContable}
                           />
                        }
                     />
                     <FormControlLabel
                        label={`FRANCISCA GODOY (${countsPagos.count_francisca})`}
                        control={
                           <Checkbox
                              name='dirigido_francisca'
                              color='primary'
                              checked={state.considerar_francisca}
                              onChange={handleChangeConsiderarPorContable}
                           />
                        }
                     />
                     <FormControlLabel
                        label={`ARNOLDO PINO (${countsPagos.count_arnoldo})`}
                        control={
                           <Checkbox
                              name='dirigido_arnoldo'
                              color='primary'
                              checked={state.considerar_arnoldo}
                              onChange={handleChangeConsiderarPorContable}
                           />
                        }
                     />


                     {/* <FormControlLabel
                     // SE DESHABILITA BOTON YA QUE NO LO REQUIEREN por ser un proceso AUTOMATICO
                        label={`Traspaso (${countsPagos.count_traspasos})`}
                        control={
                           <Checkbox
                              name='traspaso'
                              color='primary'
                              checked={state.traspaso}
                              onChange={handleChangeConsiderar}
                           />
                        }
                     /> */}
                  </Grid>
                  <Grid item xs={1} align='right'>
                     {/* <ListaNotificacionesTesoreria actualizarNotificaciones={actualizarNotificaciones} nombreUsuario={nombreApellidoUserLogged} /> */}
                  </Grid>
               </Grid>
            </Grid>

            {/* main */}
            <Grid container sx={{ ...shadowContainer }}>
               <Grid item xs={12}>
                  {isFetching && <LinearProgress />}

                  {solicitudesSeleccionadas.length > 0 &&
                     <Grid container sx={{ backgroundColor: '#C8FACD', mb: 1, p: 1, borderRadius: '8px' }}>
                        <Grid item xs={6} my="auto">
                           <Typography sx={{ ml: 4, fontSize: 14, display: 'inline' }}>
                              {solicitudesSeleccionadas.length} Seleccionado{solicitudesSeleccionadas.length > 1 && "s"}
                           </Typography>
                           <Typography sx={{ ml: 4, fontSize: 14, display: 'inline' }}>
                              Total Montos: {sumarMontos.toLocaleString()}
                           </Typography>
                        </Grid>
                        <Grid item xs={6} align="right" my="auto">
                           <LightTooltip title='Cambia el estado de la solicitud a Autorizado.'>
                              <LoadingButton
                                 variant='contained'
                                 color='primary'
                                 loading={loadingPagado}
                                 loadingPosition='start'
                                 startIcon={<SaveAsRoundedIcon />}
                                 onClick={enviarPagados}
                                 disabled={solicitudesSeleccionadas.length > 0 ? false : true}
                              >
                                 Autorizar
                              </LoadingButton>
                           </LightTooltip>
                        </Grid>
                     </Grid>
                  }
                  <TableContainer sx={isFetching && { opacity: 0.5 }}>
                     <Table>
                        <TableHeader
                           headers={(state.considerar_no_pagados || state.agr_manual || state.traspaso)
                              ? tesoreriaConfirmarPagoNoAutorizado
                              : tesoreriaConfirmarPago}
                           ordenarPor={ordenarPor}
                           orden={orden}
                           setSorted={setSorted}
                           refreshTable={() => setActualizarData(true)}
                           onSelectAllClick={(e) => handleSelectAll(e.target.checked)}
                           rowCount={solicitudes.length}                      // ðŸ‘ˆ total filas
                           numSelected={solicitudesSeleccionadas.length}      // ðŸ‘ˆ seleccionadas
                        />
                        <TableBody>
                           {solicitudes?.length > 0
                              ?
                              solicitudes.map((solicitud) =>
                                 <RowListadoPago
                                    pago={solicitud}
                                    key={`${solicitud._id}_${state.idFilter}`}
                                    setSolicitudesSeleccionadas={setSolicitudesSeleccionadas}
                                    solicitudesSeleccionadas={solicitudesSeleccionadas}
                                    noPagado={true}
                                    tipoRow={'confirmacionPago'}
                                    setSumarMontos={setSumarMontos}
                                    sumarMontos={sumarMontos}
                                    forceChecked={solicitudesSeleccionadas.includes(solicitud._id)} // ðŸ‘ˆ solo aquÃ­
                                    eliminarSolicitudListado={(id) => {
                                       setSolicitudes(prev => prev.filter(x => x._id !== id));
                                    }}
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
      </Page>
   );
};

export default ConfirmarPagado;


