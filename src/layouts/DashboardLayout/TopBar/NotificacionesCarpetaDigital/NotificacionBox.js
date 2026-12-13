'use client';

import { useEffect, useState } from 'react';
import { Box } from '@mui/material';
import { NotificacionNuevaSolicitud, NotificacionSolicitudAnulada, NotificacionSolicitudTerminada } from './tipoNotificacionBox';

export default function NotificacionBox({ notification }) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (notification) {
      setIsVisible(true);
      const t = setTimeout(() => setIsVisible(false), 10000);
      return () => clearTimeout(t);
    }
  }, [notification]);

  return (
    <Box
      sx={{
        backgroundColor: '#FFFFFF',
        color: 'black',
        zIndex: 2000,
        borderRadius: '8px',
        position: 'absolute',
        top: '12vh',
        right: '1vw',
        width: '400px',
        boxShadow: '1px 3px 15px -1px #000000',
        visibility: isVisible ? 'visible' : 'hidden',
        opacity: isVisible ? 1 : 0,
        transition: 'visibility 0.5s, opacity 0.5s linear'
      }}
    >
      {!notification?.terminado && !notification?.anulado && <NotificacionNuevaSolicitud notification={notification} setIsVisible={setIsVisible} />}
      {notification?.terminado && !notification?.anulado && <NotificacionSolicitudTerminada notification={notification} setIsVisible={setIsVisible} />}
      {notification?.anulado && <NotificacionSolicitudAnulada notification={notification} setIsVisible={setIsVisible} />}
    </Box>
  );
}
