'use client';

import React from 'react';
import { useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import bellFill from '@iconify-icons/eva/bell-fill';
import { Box, List, Badge, Divider, Typography, IconButton, Button } from '@mui/material';
import Link from 'next/link';
import Scrollbars from '@/components/Scrollbars';
import PopoverMenu from '@/components/PopoverMenu';
import NotificationItem from './NotificationItem';
import NotificationBox from './NotificationBox';
import clienteAxios from '@/config/axios';

export default function Notifications() {
  const anchorRef = useRef(null);
  const [isOpen, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [newNotification, setNewNotification] = useState(undefined);
  const [countNotifications, setCount] = useState(0);

  useEffect(() => {
    let mounted = true;
    async function consultaAPI() {
      try {
        const raw = localStorage.getItem('UserLogged');
        const user = raw ? JSON.parse(raw) : null;
        if (!user?._id) return;
        const resultCount = await clienteAxios.post(`notificaciones/${user._id}/count`, { no_leidos: true });
        const cantidad = resultCount?.data?.notificaciones ?? 0;
        if (!mounted) return;
        setCount(cantidad);
        if (resultCount.status === 200 && cantidad > 0) {
          let skip = cantidad - 10 > 0 ? cantidad - 10 : 0;
          const result = await clienteAxios.post(`/notificaciones/${user._id}`, { no_leidos: true, skip, limit: cantidad });
          if (result.status === 200 && mounted) {
            const notifs = (result?.data?.data || []).map((notif) => ({
              id: notif._id,
              title: notif.titulo,
              description: notif.mensaje,
              categoria: notif.categoria,
              numero_despacho: notif.numero_despacho,
              avatar: null,
              type: notif.categoria ? notif.categoria.nombre : undefined,
              createdAt: new Date(notif.fecha),
              isUnRead: true
            }));
            setNotifications(notifs.reverse());
          }
        }
      } catch (e) {
        // silencioso
      }
    }
    consultaAPI();
    const id = setInterval(consultaAPI, 60000);
    return () => { mounted = false; clearInterval(id); };
  }, []);

  const actualizarListado = (idNotif) => {
    setNotifications((prev) => prev.filter((n) => n.id !== idNotif));
  };

  return (
    <>
      <IconButton ref={anchorRef} onClick={() => setOpen(true)} color={isOpen ? 'primary' : 'default'} sx={{ marginRight: '10px' }}>
        <Badge badgeContent={countNotifications} color='error' sx={{ '& .MuiBadge-badge': { top: 6, right: 4 } }}>
          <Icon icon={bellFill} width={30} height={30} color="#FFFFFF" />
        </Badge>
      </IconButton>

      <PopoverMenu width={360} open={isOpen} onClose={() => setOpen(false)} anchorEl={anchorRef.current}>
        <Box sx={{ display: 'flex', alignItems: 'center', py: 2, px: 2.5, mr: 1 }}>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="subtitle1">Notificaciones</Typography>
            <Typography variant='body2' sx={{ color: 'text.secondary' }}>Tienes {countNotifications} notificaciones sin leer</Typography>
          </Box>
        </Box>
        <Divider />
        <Box sx={{ height: { xs: 340, sm: '450px' }, overflowY: 'auto' }}>
          <Scrollbars>
            <List disablePadding>
              {notifications.map((notification) => (
                <NotificationItem key={notification.id} notification={notification} actualizarListado={actualizarListado} />
              ))}
            </List>
          </Scrollbars>
        </Box>
        <Divider />
        <Box sx={{ p: 1 }}>
          <Button fullWidth disableRipple onClick={() => setOpen(false)} component={Link} href="/historial-notificaciones">
            Ver todas mis notificaciones
          </Button>
        </Box>
      </PopoverMenu>
      <NotificationBox notification={newNotification} />
    </>
  );
}
