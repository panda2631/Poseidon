'use client';

import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Box, AppBar, Toolbar, IconButton, Typography } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import HomeIcon from '@mui/icons-material/Home';
import Account from './Account';
import Notifications from './Notifications';
import NotificacionesCarpetaDigital from './NotificacionesCarpetaDigital';
import { ModalAvisoBL } from '@/components/gestionBL/ModalAvisoBL';
import { ModalSoporte } from '@/components/GestionSoporte/ModalSoporte';
import SessionTimer from '@/components/SessionTimer';
import Logo from '@/components/Logo';
import clienteAxios from '@/config/axios';
import tenant from '@/tenants';

const APPBAR_MOBILE = 64;
const APPBAR_DESKTOP = 56;

TopBar.propTypes = { onOpenNav: PropTypes.func };

export default function TopBar({ onOpenNav }) {
  const router = useRouter();
  const [avisobl, setAvisobl] = useState();
  const [user, setUser] = useState(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('UserLogged');
      const u = raw ? JSON.parse(raw) : null;
      setUser(u);
      if (!u) router.replace(tenant.routes.login);
    } catch (e) { router.replace(tenant.routes.login); }
  }, [router]);

  useEffect(() => {
    async function getAvisoBL() {
      try {
        const response = await clienteAxios.post('/despachos/obtener_bl_recientes', {
          fecha_desde: '2023-05-01',
          fecha_hasta: '2023-05-03',
          titulos: ['BL Canjeado']
        });
        if (response.status === 200) setAvisobl(response.data);
      } catch (e) {
        // silencioso: notificación secundaria
      }
    }
    getAvisoBL();
  }, []);

  return (
    <AppBar
      position="fixed"
      sx={{
        boxShadow: '0px 0px 12px 4px rgba(0,0,0,0.4)',
        backdropFilter: 'blur(8px)',
        backgroundColor: 'primary.main',
        zIndex: 1300
      }}
    >
      <Toolbar
        sx={{
          minHeight: APPBAR_MOBILE,
          '@media (min-width: 900px)': { padding: 0 },
          '@media (min-width: 1200px)': { minHeight: APPBAR_DESKTOP }
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <IconButton onClick={onOpenNav} sx={{ borderRight: (theme) => `2px solid ${theme.palette.primary.dark}`, borderRadius: '2px', height: 46 }}>
              <MenuIcon fontSize='large' sx={{ color: '#FFFFFF' }} />
            </IconButton>

            <Box sx={{ display: { xs: 'none', md: 'inline-flex' } }}>
              <IconButton component={Link} href={tenant.routes.home || '/home'} sx={{ borderRight: (theme) => `2px solid ${theme.palette.primary.dark}`, borderRadius: '2px', height: 46 }}>
                <HomeIcon fontSize='large' sx={{ color: '#FFFFFF' }} />
              </IconButton>
            </Box>

            <Box px="12px">
              <Logo height={32} alt={tenant.name} />
            </Box>

            <Typography px='12px' sx={{ color: '#FFFFFF', display: { xs: 'none', md: 'block' } }}>
              {tenant.shortName || tenant.name} v{tenant.version}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Box sx={{ color: '#fff', fontSize: 12, display: { xs: 'none', lg: 'block' }, mr: 1 }}>
              <SessionTimer />
            </Box>
            {(user && user?.perfil?.nombre?.toLowerCase() === 'gerencia') && <ModalAvisoBL avisobl={avisobl} />}
            <Account />
            <ModalSoporte />
            <NotificacionesCarpetaDigital />
            <Notifications />
          </Box>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
