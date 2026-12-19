import tenant from '@/tenants';
import { useState } from 'react';
import { useQuery } from 'react-query';
import { shadowContainer } from '@/components/containerStyle';
import { getDespachoByNumero, getUsuariosSolicitudDocumento, NO_REFRESH } from '@/api';
import { CircularProgressBasic } from '@/components/circularProgress';
import { solicitudesIndex, solicitudesIndexHistorial } from '@/utils/headers';
import { Grid, Typography, Box, Table, TableRow, TableCell, TableContainer, TextField, Autocomplete } from '@mui/material'
import Page from '@/components/Page'
import TableHeader from '@/components/HeaderTable';
import RowSolicitudes from '@/components/Solicitudes/RowSolicitudes';
import useGetSolicitudesDocumentos from '@/hooks/api/home/useGetSolicitudesDocumentos';

//icons
import SendIcon from '@mui/icons-material/Send';
import InboxIcon from '@mui/icons-material/Inbox';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import HistoryIcon from '@mui/icons-material/History';

//styles
import '@/css/hoverGris.css'
const fondoRedondoIcon = { height: '60px', width: '60px', borderRadius: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }
const fondoGrisBoton = { backgroundColor: '#d1d1d1' }


const Solicitudes = () => {
   const { nombres, apellidos, perfil } = JSON.parse(localStorage.UserLogged)

   const nombreUsuarioLogeado = `${nombres} ${apellidos}`

   const [cargando, setCargando] = useState(false)
   const [despacho, setDespacho] = useState(undefined)
   const [errorDespacho, setErrorDespacho] = useState(false)
   const [errorNroDespachoLargo, setErrorNroDespachoLargo] = useState(false)
   const [opciones, setOpciones] = useState({ solicitudesRecibidas: true, solicitudesEnviadas: false, historial: false })

   const [params, setParams] = useState({
      numero_despacho: '',
      solicitante: '',
      solicitado: nombreUsuarioLogeado,
      anulado: false,
      terminado: false
   })

   //DATA <----------
   const { data, cantidadRecibidas, cantidadEnviadas, cargando: isFetching, error, fetchData } = useGetSolicitudesDocumentos(params, nombreUsuarioLogeado)
   const { data: usuarios } = useQuery('Usuarios', getUsuariosSolicitudDocumento, NO_REFRESH);
   //;

   function changeSolicitudes(opcion) {
      if (opcion === 'recibidas') {
         setOpciones({ solicitudesRecibidas: true, solicitudesEnviadas: false, historial: false, })
         setParams({ ...params, numero_despacho: '', solicitado: nombreUsuarioLogeado, solicitante: '' })
      } else if (opcion === 'enviadas') {
         setOpciones({ solicitudesRecibidas: false, solicitudesEnviadas: true, historial: false })
         setParams({ ...params, numero_despacho: '', solicitado: '', solicitante: nombreUsuarioLogeado })
      } else if (opcion === 'historial') {
         setOpciones({ solicitudesRecibidas: false, solicitudesEnviadas: false, historial: true })
         setParams({ ...params, numero_despacho: '', solicitado: '', solicitante: '' })
      }
   }


   function handleChange(variable, valor) {
      if (variable === 'numero_despacho' && valor.length < 6)
         setErrorNroDespachoLargo(true)
      else
         setErrorNroDespachoLargo(false)

      setParams({ ...params, [variable]: valor })
   }


   function handleEnter(event) {
      if (event.key.toLowerCase() === 'enter') {
         buscarDespacho()
      }
   }


   async function buscarDespacho() {
      setCargando(true)
      const paramsNroDespacho = {
         numero_despacho: params.numero_despacho,
         skip: 0,
         sort_eta: -1,
         limit: 50
      }

      const res = await getDespachoByNumero(paramsNroDespacho)
      if (res.despachos.status === 200) {
         const data = res.despachos.data[0]
         if (data) setErrorDespacho(false)
         else setErrorDespacho(true)

         setDespacho(data)
         setCargando(false)
      }
   }


   return (
      <Page title={"Solicitudes | ${tenant?.texts?.appName || 'Agencia'}"}>
         <Grid container sx={{ px: 1 }}>
            <Grid
               className="onHoverGris"
               item
               xs={4.9}
               sx={shadowContainer}
               style={opciones.solicitudesRecibidas ? fondoGrisBoton : {}}
               height={'15vh'}
               display={'flex'}
               alignItems={'center'}
               onClick={() => changeSolicitudes('recibidas')}
            >
               <Grid container direction={'row'} justifyContent={'space-around'}>
                  <Grid item display={'flex'} alignItems={'center'}>
                     <Typography variant="h6">Solicitudes Recibidas</Typography>
                  </Grid>
                  <Grid item display={'flex'} alignItems={'center'}>
                     <Box sx={fondoRedondoIcon} style={{ backgroundColor: '#00AB55' }} color={'#fff'}>
                        <InboxIcon fontSize="large" />
                     </Box>
                     <Typography variant="h4" sx={{ ml: 1 }}>{cantidadRecibidas}</Typography>
                  </Grid>
               </Grid>
            </Grid>
            <Grid item xs={0.1} />
            <Grid
               className="onHoverGris"
               item
               xs={4.9}
               sx={shadowContainer}
               style={opciones.solicitudesEnviadas ? fondoGrisBoton : {}}
               height={'15vh'}
               display={'flex'}
               alignItems={'center'}
               onClick={() => changeSolicitudes('enviadas')}
            >
               <Grid container direction={'row'} justifyContent={'space-around'}>
                  <Grid item display={'flex'} alignItems={'center'}>
                     <Typography variant="h6">Solicitudes Enviadas</Typography>
                  </Grid>
                  <Grid item display={'flex'} alignItems={'center'}>
                     <Box sx={fondoRedondoIcon} style={{ backgroundColor: '#237FDB' }} color={'#fff'}>
                        <SendIcon fontSize="large" />
                     </Box>
                     <Typography variant="h4" sx={{ ml: 1 }}>{cantidadEnviadas}</Typography>
                  </Grid>
               </Grid>
            </Grid>
            <Grid item xs={0.1} />
            <Grid
               className="onHoverGris"
               item
               xs={2}
               sx={shadowContainer}
               style={opciones.historial ? fondoGrisBoton : {}}
               height={'15vh'}
               display={'flex'}
               alignItems={'center'}
               onClick={() => changeSolicitudes('historial')}
            >
               <Grid container direction={'row'} justifyContent={'space-around'}>
                  <Grid item display={'flex'} alignItems={'center'}>
                     <Typography variant="h6">Historial</Typography>
                  </Grid>
                  <Grid item display={'flex'} alignItems={'center'}>
                     <Box sx={fondoRedondoIcon} style={{ backgroundColor: '#D4AF66' }} color={'#fff'}>
                        <HistoryIcon fontSize="large" />
                     </Box>
                  </Grid>
               </Grid>
            </Grid>
            <Grid item xs={12} sx={shadowContainer}>
               {perfil?.nombre === 'Gerencia' &&
                  <Grid container sx={{ mb: 1 }}>
                     <Grid item sx={{ mt: 2 }}>
                        <TextField
                           label='NÃºmero despacho'
                           InputLabelProps={{ shrink: true }}
                           size='small'
                           color={(errorDespacho || errorNroDespachoLargo) && 'error'}
                           focused={errorDespacho || errorNroDespachoLargo}
                           value={params.numero_despacho}
                           sx={{ width: '300px' }}
                           onChange={(e) => handleChange('numero_despacho', e.target.value)}
                           onKeyDown={(e) => handleEnter(e)}
                        />
                     </Grid>
                     <Grid item sx={{ mt: 2 }}>
                        <Autocomplete
                           disablePortal
                           id="combo-box-perfiles"
                           options={usuarios ?? ''}
                           size={'small'}
                           sx={{ ml: 2, width: '300px' }}
                           renderInput={(params) => <TextField {...params} label="Ver como" InputLabelProps={{ shrink: true }} />}
                           onChange={(_, valor) => handleChange('solicitado', valor)}
                        />
                     </Grid>
                  </Grid>
               }
               <TableContainer sx={(perfil?.nombre === 'Gerencia' ? { maxHeight: '51vh' } : { maxHeight: '60vh' })}>
                  <Table stickyHeader>
                     <TableHeader headers={opciones.historial ? solicitudesIndexHistorial : solicitudesIndex} />
                     {data && !isFetching && data.map((item, index) =>
                        <RowSolicitudes solicitud={item} opciones={opciones} key={index} fetchData={fetchData} />
                     )}

                     {isFetching &&
                        <TableRow>
                           <TableCell colSpan={12} align='center' sx={{ py: 6 }}>
                              <CircularProgressBasic />
                           </TableCell>
                        </TableRow>
                     }

                     {data?.length < 1 && !isFetching &&
                        <TableRow>
                           <TableCell colSpan={12} align='center' sx={{ py: 6 }}>
                              <SearchOffIcon fontSize="medium" /> No se encontraron solicitudes
                           </TableCell>
                        </TableRow>
                     }
                  </Table>
               </TableContainer>
            </Grid>
         </Grid>
      </Page >
   )
}

export default Solicitudes


