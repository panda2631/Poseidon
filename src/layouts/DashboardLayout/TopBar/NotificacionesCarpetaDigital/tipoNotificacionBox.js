'use client';

import { useEffect, useState } from 'react';
import { Box, Grid, Typography, IconButton } from '@mui/material';
import QueryBuilderIcon from '@mui/icons-material/QueryBuilder';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import Link from 'next/link';

export function NotificacionNuevaSolicitud({ notification, setIsVisible }) {
  return (
    <Grid container sx={{ p: 1 }}>
      <Grid item xs={11}>
        <Typography fontSize="14px" fontWeight="bold" color="primary">Solicitud de documento</Typography>
      </Grid>
      <Grid item xs={1} align="right">
        <IconButton size="small" onClick={() => setIsVisible(false)}><CloseRoundedIcon /></IconButton>
      </Grid>
      <Grid item xs={2} display="flex" justifyContent="center" alignItems="center">
        <Box component="img" src="/static/icons/HistorialNotificaciones/solicitudes.svg" alt="" sx={{ width: 28, height: 28 }} />
      </Grid>
      <Grid item xs={10}>
        <Typography fontSize="12px">
          {notification?.solicitante} le ha solicitado el documento {notification?.documentos_solicitados?.[0]} para el despacho {notification?.numero_despacho}.
        </Typography>
      </Grid>
      <Grid item xs={4}>
        <Typography fontSize='12px'><QueryBuilderIcon sx={{ fontSize: 12, mr: 0.5, verticalAlign: 'middle' }} />Justo ahora</Typography>
      </Grid>
      <Grid item xs={8} align="right">
        <Typography fontWeight="bold" fontSize="12px">
          <Link href={`/carpeta-digital/${notification?.numero_despacho || ''}`} style={{ cursor: 'pointer' }}>Ir a carpeta digital</Link>
        </Typography>
      </Grid>
    </Grid>
  );
}

export function NotificacionSolicitudTerminada({ notification, setIsVisible }) {
  return (
    <Grid container sx={{ p: 1 }}>
      <Grid item xs={11}>
        <Typography fontSize="14px" fontWeight="bold" color="primary">Solicitud de documento completada</Typography>
      </Grid>
      <Grid item xs={1} align="right">
        <IconButton size="small" onClick={() => setIsVisible(false)}><CloseRoundedIcon /></IconButton>
      </Grid>
      <Grid item xs={2} display="flex" justifyContent="center" alignItems="center">
        <Box component="img" src="/static/icons/HistorialNotificaciones/solicitudAprobada.svg" alt="" sx={{ width: 28, height: 28 }} />
      </Grid>
      <Grid item xs={10}>
        <Typography fontSize="12px">Se ha completado la solicitud de {notification?.documentos_solicitados?.[0]} para el despacho {notification?.numero_despacho}.</Typography>
      </Grid>
      <Grid item xs={4}>
        <Typography fontSize='12px'><QueryBuilderIcon sx={{ fontSize: 12, mr: 0.5, verticalAlign: 'middle' }} />Justo ahora</Typography>
      </Grid>
    </Grid>
  );
}

export function NotificacionSolicitudAnulada({ notification, setIsVisible }) {
  return (
    <Grid container sx={{ p: 1 }}>
      <Grid item xs={11}>
        <Typography fontSize="14px" fontWeight="bold" color="primary">Solicitud de documento anulada</Typography>
      </Grid>
      <Grid item xs={1} align="right">
        <IconButton size="small" onClick={() => setIsVisible(false)}><CloseRoundedIcon /></IconButton>
      </Grid>
      <Grid item xs={2} display="flex" justifyContent="center" alignItems="center">
        <Box component="img" src="/static/icons/HistorialNotificaciones/iconCancelar.svg" alt="" sx={{ width: 28, height: 28 }} />
      </Grid>
      <Grid item xs={10}>
        <Typography fontSize="12px">Se ha eliminado la solicitud de {notification?.documentos_solicitados?.[0]} para el despacho {notification?.numero_despacho}.</Typography>
      </Grid>
      <Grid item xs={4}>
        <Typography fontSize='12px'><QueryBuilderIcon sx={{ fontSize: 12, mr: 0.5, verticalAlign: 'middle' }} />Justo ahora</Typography>
      </Grid>
    </Grid>
  );
}
