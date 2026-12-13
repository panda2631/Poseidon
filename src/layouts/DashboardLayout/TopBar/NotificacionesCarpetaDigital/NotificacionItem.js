'use client';

import React from 'react';
import Link from 'next/link';
import { Box, ListItemButton, Typography, ListItemText, ListItemAvatar } from '@mui/material';
import { formatearFechaSumarHora } from '@/components/GenericActions';
import { formatDistanceToNow } from 'date-fns';
import es from 'date-fns/locale/es';
import { Icon } from '@iconify/react';
import clockFill from '@iconify-icons/eva/clock-fill';

export default function NotificacionItem({ notification }) {
  const fechaUltimaModificacionMasCuatro = formatearFechaSumarHora(notification?.fecha_utlima_modificacion, 4);
  const iconSrc = !notification?.terminado && !notification?.anulado
    ? '/static/icons/HistorialNotificaciones/solicitudes.svg'
    : notification?.terminado && !notification?.anulado
      ? '/static/icons/HistorialNotificaciones/solicitudAprobada.svg'
      : '/static/icons/HistorialNotificaciones/iconCancelar.svg';

  const href = notification?.numero_despacho ? `/carpeta-digital/${notification.numero_despacho}` : '#';

  return (
    <ListItemButton component={Link} href={href} disableGutters sx={{ px: 2.5, py: 1.5 }}>
      <ListItemAvatar sx={{ pl: 0 }}>
        <Box component="img" src={iconSrc} alt="" sx={{ width: 28, height: 28 }} />
      </ListItemAvatar>
      <ListItemText
        sx={{ pr: 1 }}
        primary={
          <Box>
            <Typography color="primary" fontSize="12px">
              {!notification?.terminado && !notification?.anulado && `Solicitado por ${notification?.solicitante}`}
              {notification?.terminado && !notification?.anulado && `Solicitud completada`}
              {notification?.anulado && `Solicitud anulada`}
            </Typography>
            <Typography fontSize="12px">
              {notification?.documentos_solicitados?.[0]} para el despacho {notification?.numero_despacho}.
            </Typography>
          </Box>
        }
        secondary={
          <Typography variant='caption' sx={{ mt: 0.5, display: 'flex', alignItems: 'center', color: 'text.disabled' }}>
            <Box component={Icon} icon={clockFill} sx={{ mr: 0.5, width: 16, height: 16 }} />
            {fechaUltimaModificacionMasCuatro ? formatDistanceToNow(new Date(fechaUltimaModificacionMasCuatro), { locale: es }) : ''}
          </Typography>
        }
      />
    </ListItemButton>
  );
}
