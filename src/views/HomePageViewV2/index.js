'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { Grid, Typography, Box, LinearProgress } from '@mui/material';
import Page from '@/components/Page';
import TablaDespachos from '@/components/Home/TablaDespachos';
import { shadowContainer } from '@/components/containerStyle';
import LoadingScreen from '@/components/LoadingScreen';
import useGetCalendarData from '@/hooks/api/home/useGetCalendarData';
import useGetDashboard from '@/hooks/api/home/useGetDashboard';
import CalendarIcon from '@mui/icons-material/CalendarToday';
import IconDinAprobada from '@mui/icons-material/AssignmentTurnedInRounded';
import IconRetiradas from '@mui/icons-material/LocalShippingRounded';
import IconPagadas from '@mui/icons-material/PaidRounded';
import LightTooltipComponent from '@/components/Tooltip/LightTooltip';
import { CalendarContainer } from '@/components/HomeComponents/CalendarContainer';
import tenant from '@/tenants';
import './cssCalendar.css';

const FullCalendarBlock = dynamic(() => import('./FullCalendarBlock'), { ssr: false, loading: () => <Box sx={{ py: 6 }}><LoadingScreen /></Box> });

const fondoGrisBoton = { backgroundColor: '#d1d1d1' };
const fondoRedondoIcon = { height: { xs: '40px', lg: '70px' }, width: { xs: '40px', lg: '70px' }, borderRadius: '30%', display: 'flex', justifyContent: 'center', alignItems: 'center' };

export default function HomePageViewV2() {
  const { calendarData, loading, fetchData } = useGetCalendarData();
  const [filtroDashboard, setFiltroDashboard] = useState(undefined);
  const { despachosFiltrados: dashboardData, cantidadAceptadas, cantidadPagadas, cantidadRetiradas } = useGetDashboard(filtroDashboard);
  const [nave, setNave] = useState({});
  const [open, setOpen] = useState(false);
  const [opciones, setOpciones] = useState({ calendario: true, aceptadas: false, retiradas: false, pagadas: false });
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    function handle() { setIsMobile(window.innerWidth <= 1048); }
    handle();
    window.addEventListener('resize', handle);
    return () => window.removeEventListener('resize', handle);
  }, []);

  function changeSolicitudes(opcion) {
    if (opcion === 'calendario') { setOpciones({ calendario: true, aceptadas: false, retiradas: false, pagadas: false }); setFiltroDashboard(undefined); }
    else if (opcion === 'aceptadas') { setOpciones({ calendario: false, aceptadas: true, retiradas: false, pagadas: false }); setFiltroDashboard('aceptadas'); }
    else if (opcion === 'retiradas') { setOpciones({ calendario: false, aceptadas: false, retiradas: true, pagadas: false }); setFiltroDashboard('retiradas'); }
    else if (opcion === 'pagadas') { setOpciones({ calendario: false, aceptadas: false, retiradas: false, pagadas: true }); setFiltroDashboard('pagadas'); }
  }

  const openModal = (event) => {
    const extendedProps = event.extendedProps || {};
    setNave({
      color: event.backgroundColor || extendedProps.color,
      manifiesto: extendedProps.manifiesto,
      nombre_aduana: extendedProps.nombre_aduana,
      nombre_nave: extendedProps.nombre_nave,
      fecha_arribo_efectivo: extendedProps.fecha_arribo_efectivo,
      count: extendedProps.info_despacho,
      din_aceptada: extendedProps.info_din_aprobada,
      din_retirado: extendedProps.info_din_retirado,
      din_pendiente: extendedProps.info_din_pendiente,
      fecha_estimada_arribo_aduana: extendedProps.fecha_estimada_arribo_aduana,
      fecha_estimada_arribo_puerto: extendedProps.fecha_estimada_arribo_puerto,
      fecha_eta_modificada: extendedProps.fecha_eta_modificada,
      title: event.title,
      gira: extendedProps.gira,
      sitio: extendedProps.sitio,
      nombre_sitio: extendedProps.nombre_sitio
    });
    setOpen(true);
  };

  const renderEventContent = (eventInfo) => {
    const { info_despacho, info_din_pendiente, fecha_eta_modificada, gira, sitio } = eventInfo.event.extendedProps;
    const hora = eventInfo.event.start ? new Date(eventInfo.event.startStr || eventInfo.event.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
    return (
      <Grid container spacing={0.5} alignItems='center' sx={{ px: 0.5, cursor: 'pointer', flexWrap: 'nowrap' }}>
        <Grid item>
          <LightTooltipComponent title="Total despachos" placement="top">
            <Box sx={{ display: 'flex', paddingX: '6px', backgroundColor: '#828282', color: 'white', borderRadius: '10px', justifyContent: 'center', alignItems: 'center', minWidth: '18px', height: '18px' }}>
              <Typography fontSize="10px" lineHeight={1}>{info_despacho}</Typography>
            </Box>
          </LightTooltipComponent>
        </Grid>
        <Grid item>
          <LightTooltipComponent title="DIN pendiente" placement="top">
            <Box sx={{ display: 'flex', paddingX: '6px', backgroundColor: '#FF4842', color: 'white', borderRadius: '10px', justifyContent: 'center', alignItems: 'center', minWidth: '18px', height: '18px' }}>
              <Typography fontSize="10px" lineHeight={1}>{info_din_pendiente}</Typography>
            </Box>
          </LightTooltipComponent>
        </Grid>
        {gira && (
          <Grid item>
            <LightTooltipComponent title="Nave a la gira" placement="top">
              <Box sx={{ display: 'flex', paddingX: '5px', backgroundColor: '#FFAB00', color: '#000', borderRadius: '10px', justifyContent: 'center', alignItems: 'center', height: '18px' }}>
                <Typography fontSize="9px" fontWeight="bold" lineHeight={1}>G</Typography>
              </Box>
            </LightTooltipComponent>
          </Grid>
        )}
        {sitio && (
          <Grid item>
            <LightTooltipComponent title="Sin sitio asignado" placement="top">
              <Box sx={{ display: 'flex', paddingX: '5px', backgroundColor: '#7A0CEE', color: 'white', borderRadius: '10px', justifyContent: 'center', alignItems: 'center', height: '18px' }}>
                <Typography fontSize="9px" fontWeight="bold" lineHeight={1}>S</Typography>
              </Box>
            </LightTooltipComponent>
          </Grid>
        )}
        <Grid item sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', overflow: 'hidden', ml: 0.5 }}>
          <Typography fontSize='11px' sx={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', mr: 1 }}>
            {eventInfo.event.title}{fecha_eta_modificada && ' - (M)'}
          </Typography>
          {hora && <Typography fontSize='10px' sx={{ color: '#000000', whiteSpace: 'nowrap', ml: 'auto' }}>{hora}</Typography>}
        </Grid>
      </Grid>
    );
  };

  const cardSx = {
    height: { xs: '9vh', md: '12vh' },
    display: 'flex',
    alignItems: 'center',
    ...shadowContainer,
    transition: 'background 0.3s',
    cursor: 'pointer',
    '&:hover': { backgroundColor: '#DEDEDE' },
    '&:active': { backgroundColor: '#D1D1D1' }
  };

  return (
    <Page title={`Home | ${tenant.name}`}>
      {loading && <LinearProgress />}
      <Grid container>
        <Grid item xs={5.9} sm={4.2} sx={{ ...cardSx, ...(opciones.calendario ? fondoGrisBoton : {}) }} onClick={() => changeSolicitudes('calendario')}>
          <Grid container direction="row" justifyContent="space-around">
            <Grid item display="flex" alignItems="center"><Typography variant="h6">Calendario</Typography></Grid>
            <Grid item display='flex' alignItems='center'><Box sx={fondoRedondoIcon} style={{ backgroundColor: '#f4da69' }} color='#fff'><CalendarIcon /></Box></Grid>
          </Grid>
        </Grid>
        <Grid item xs={0.1} />
        <Grid item xs={5.9} sm={2.5} sx={{ ...cardSx, ...(opciones.aceptadas ? fondoGrisBoton : {}) }} onClick={() => changeSolicitudes('aceptadas')}>
          <Grid container direction="row" justifyContent="space-around">
            <Grid item display="flex" alignItems="center">
              <Typography sx={{ display: { xs: 'none', md: 'flex' } }} variant='h6'>Din Aceptadas</Typography>
              <Typography sx={{ display: { xs: 'flex', md: 'none' } }} variant='h6'>Din Acep.</Typography>
            </Grid>
            <Grid item display="flex" alignItems="center">
              <Box sx={fondoRedondoIcon} style={{ backgroundColor: '#2db7e2' }} color='#fff'><IconDinAprobada /></Box>
              <Typography variant="h4" sx={{ ml: 1 }}>{cantidadAceptadas}</Typography>
            </Grid>
          </Grid>
        </Grid>
        <Grid item xs={0.1} />
        <Grid item xs={5.9} sm={2.5} sx={{ ...cardSx, ...(opciones.retiradas ? fondoGrisBoton : {}) }} onClick={() => changeSolicitudes('retiradas')}>
          <Grid container direction="row" justifyContent="space-around">
            <Grid item display="flex" alignItems="center"><Typography variant="h6">Retiradas</Typography></Grid>
            <Grid item display="flex" alignItems="center">
              <Box sx={fondoRedondoIcon} style={{ backgroundColor: '#f9b471' }} color='#fff'><IconRetiradas /></Box>
              <Typography variant="h4" sx={{ ml: 1 }}>{cantidadRetiradas}</Typography>
            </Grid>
          </Grid>
        </Grid>
        <Grid item xs={0.1} />
        <Grid item xs={5.9} sm={2.5} sx={{ ...cardSx, ...(opciones.pagadas ? fondoGrisBoton : {}) }} onClick={() => changeSolicitudes('pagadas')}>
          <Grid container direction="row" justifyContent="space-around">
            <Grid item display="flex" alignItems="center"><Typography variant="h6">Pagadas</Typography></Grid>
            <Grid item display="flex" alignItems="center">
              <Box sx={fondoRedondoIcon} style={{ backgroundColor: '#61DB99' }} color='#fff'><IconPagadas /></Box>
              <Typography variant="h4" sx={{ ml: 1 }}>{cantidadPagadas}</Typography>
            </Grid>
          </Grid>
        </Grid>
      </Grid>

      {loading && (
        <Box sx={{ height: '60vh', width: '100%', position: 'relative' }}>
          <Box sx={{ position: 'absolute', display: 'flex', justifyContent: 'center', width: '100%', top: '70%' }}>
            <Typography variant="h3">Cargando Calendario...</Typography>
          </Box>
          <LoadingScreen />
        </Box>
      )}

      {!loading && opciones.calendario && (
        <Grid container>
          <Grid item xs={12} mt={1} p={3} sx={{ ...shadowContainer }}>
            <Grid container direction="row" justifyContent="space-between" alignItems="center" pb={2}>
              <Grid item sx={{ display: 'flex', justifyContent: 'center', marginBottom: 1 }}>
                <Typography sx={{ fontSize: '14px', display: 'flex', alignItems: 'center' }}>
                  <Box component='span' sx={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#2db7e2', mr: 1, display: 'inline-block' }} />
                  Valparaíso
                </Typography>
                <Typography sx={{ ml: 3, fontSize: '14px', display: 'flex', alignItems: 'center' }}>
                  <Box component='span' sx={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#f9b471', mr: 1, display: 'inline-block' }} />
                  San Antonio
                </Typography>
              </Grid>
            </Grid>

            <FullCalendarBlock isMobile={isMobile} calendarData={calendarData} openModal={openModal} renderEventContent={renderEventContent} />

            {nave && <CalendarContainer data={nave} open={open} setOpen={setOpen} actualizarCalendario={() => fetchData()} />}
          </Grid>
        </Grid>
      )}

      {dashboardData && !loading && filtroDashboard && <TablaDespachos data={dashboardData} />}
    </Page>
  );
}
