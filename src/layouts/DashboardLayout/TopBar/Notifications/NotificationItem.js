'use client';

import React, { useState } from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import es from 'date-fns/locale/es';
import { Icon } from '@iconify/react';
import clockFill from '@iconify-icons/eva/clock-fill';
import { Box, Avatar, ListItemButton, Typography, ListItemText, ListItemAvatar } from '@mui/material';
import clienteAxios from '@/config/axios';

const NOTI_CON_GESTION = ['60cd01077cee67000a540616', '60d34cfd1af2bf000afba09d'];

function renderContent(notification) {
  const title = (
    <Typography variant="subtitle2">
      {notification.title}
      <Typography component='span' variant='body2' sx={{ color: 'text.secondary' }}>
        &nbsp; {notification.description}
      </Typography>
    </Typography>
  );

  const avatarSrc = notification.type === 'Actualizaciones'
    ? '/static/icons/HistorialNotificaciones/actualizaciones.svg'
    : notification.type === 'Solicitud'
      ? '/static/icons/HistorialNotificaciones/solicitudes.svg'
      : '/static/icons/HistorialNotificaciones/robot.svg';

  return {
    avatar: <Box component="img" alt={notification.title} src={avatarSrc} sx={{ width: 28, height: 28 }} />,
    title
  };
}

NotificationItem.propTypes = { notification: PropTypes.object.isRequired, actualizarListado: PropTypes.func };

export default function NotificationItem({ notification, actualizarListado }) {
  const { avatar, title } = renderContent(notification);
  const [showItem, setShowItem] = useState(true);

  const putNotificationReaded = async () => {
    try {
      let response = await clienteAxios.put('/notificaciones/marcar_leidos', { notificaciones_id: [notification.id] });
      if (response.status === 200) {
        setShowItem(false);
        if (actualizarListado) actualizarListado(notification.id);
      }
    } catch (error) {}
  };

  const linkTo = NOTI_CON_GESTION.some((id) => id === notification?.categoria?._id) === true
    ? `/resumen-despachos/${notification.numero_despacho}`
    : '#';

  if (!showItem) return null;

  return (
    <ListItemButton
      component={Link}
      href={linkTo}
      disableGutters
      onClick={putNotificationReaded}
      sx={{ px: 2.5, py: 1.5, ...(notification.isUnRead && { bgcolor: 'action.selected' }) }}
    >
      <ListItemAvatar>
        <Avatar sx={{ bgcolor: 'background.neutral' }}>{avatar}</Avatar>
      </ListItemAvatar>
      <ListItemText
        primary={title}
        secondary={
          <Typography variant='caption' sx={{ mt: 0.5, display: 'flex', alignItems: 'center', color: 'text.disabled' }}>
            <Box component={Icon} icon={clockFill} sx={{ mr: 0.5, width: 16, height: 16 }} />
            {notification.createdAt ? formatDistanceToNow(new Date(notification.createdAt), { locale: es }) : ''}
          </Typography>
        }
      />
    </ListItemButton>
  );
}
