'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import bellFill from '@iconify-icons/eva/bell-fill';
import { Box, List, Badge, Divider, Typography, IconButton } from '@mui/material';
import Scrollbars from '@/components/Scrollbars';
import PopoverMenu from '@/components/PopoverMenu';
import NotificacionBox from './NotificacionBox';
import NotificacionItem from './NotificacionItem';
import { getNotificacionesTop10 } from '@/api';
import { CircularProgressBasic } from '@/components/circularProgress';

export default function NotificacionesCarpetaDigital() {
  const anchorRef = useRef(null);
  const [isOpen, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [countNotifications, setCount] = useState(0);
  const [newNotification, setNewNotification] = useState(undefined);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        setLoading(true);
        const res = await getNotificacionesTop10();
        if (!mounted) return;
        if (res?.status === 200 && Array.isArray(res.data)) {
          const raw = localStorage.getItem('UserLogged');
          const user = raw ? JSON.parse(raw) : null;
          const nombreApellidoUsuario = `${user?.nombres || ''} ${user?.apellidos || ''}`.trim();
          const list = nombreApellidoUsuario ? res.data.filter((el) => el.solicitado === nombreApellidoUsuario) : res.data;
          setNotifications(list);
        }
      } catch (e) {
        // silencioso
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    const id = setInterval(load, 60000);
    return () => { mounted = false; clearInterval(id); };
  }, []);

  useEffect(() => { if (isOpen) setCount(0); }, [isOpen]);

  return (
    <>
      <IconButton ref={anchorRef} onClick={() => setOpen(true)} color={isOpen ? 'primary' : 'default'} sx={{ marginRight: '10px' }}>
        <Badge badgeContent={countNotifications} color='error' sx={{ '& .MuiBadge-badge': { top: 6, right: 4 } }}>
          <Icon icon={bellFill} width={30} height={30} color="#FFFFFF" />
        </Badge>
      </IconButton>

      <PopoverMenu width="450px" open={isOpen} onClose={() => setOpen(false)} anchorEl={anchorRef.current}>
        <Box sx={{ display: 'flex', alignItems: 'center', py: 2, px: 2.5, mr: 1 }}>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="subtitle1">Notificaciones</Typography>
          </Box>
        </Box>
        <Divider />
        <Box sx={{ height: { xs: 340, sm: '450px' }, overflowY: 'auto' }}>
          <Scrollbars>
            <List disablePadding>
              {!loading && notifications?.length > 0 ? (
                notifications.map((notification, idx) => <NotificacionItem key={notification.id || notification._id || idx} notification={notification} />)
              ) : (
                <Box align='center' sx={{ mt: '20vh' }}><CircularProgressBasic /></Box>
              )}
            </List>
          </Scrollbars>
        </Box>
        <Divider />
      </PopoverMenu>
      <NotificacionBox notification={newNotification} />
    </>
  );
}
