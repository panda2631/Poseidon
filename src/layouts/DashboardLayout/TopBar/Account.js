'use client';

import React, { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Icon } from '@iconify/react';
import personFill from '@iconify-icons/eva/person-fill';
import { alpha } from '@mui/material/styles';
import { Box, Avatar, Button, Divider, MenuItem, Typography, IconButton } from '@mui/material';
import PopoverMenu from '@/components/PopoverMenu';
import { clearSession } from '@/utils/session';
import tenant from '@/tenants';

const MENU_OPTIONS = [
  { label: 'Perfil', icon: personFill, linkTo: '/perfil-usuario' }
];

export default function Account() {
  const anchorRef = useRef(null);
  const [isOpen, setOpen] = useState(false);
  const [user, setUser] = useState(null);
  const router = useRouter();

  useEffect(() => {
    try {
      const raw = localStorage.getItem('UserLogged');
      const u = raw ? JSON.parse(raw) : null;
      setUser(u);
      if (!u) router.replace(tenant.routes.login);
    } catch (e) {
      router.replace(tenant.routes.login);
    }
  }, [router]);

  const logout = () => {
    clearSession();
    window.location.href = tenant.routes.login;
  };

  return (
    <>
      <IconButton
        ref={anchorRef}
        onClick={() => setOpen(true)}
        sx={{
          p: 0,
          ...(isOpen && { '&:before': { zIndex: 1, content: "''", width: '100%', height: '100%', borderRadius: '50%', position: 'absolute', bgcolor: (theme) => alpha(theme.palette.grey[900], 0.72) } })
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', height: 46, p: { xs: '4px', md: '4px 16px 4px 8px' }, borderRadius: '26px', background: (theme) => theme.palette.grey[200], textAlign: 'left', textDecoration: 'none' }}>
          <Avatar alt="My Avatar" src="/static/images/avatars/avatar_default.jpg" sx={{ width: 30, height: 30 }} />
          <Box sx={{ mx: 1.5, display: { xs: 'none', md: 'block' } }}>
            <Typography variant='subtitle2' sx={{ color: '#212B36', fontSize: '12px', textDecoration: 'none' }}>
              {user && user.nombres} {user && user.apellidos}
            </Typography>
            <Typography variant='body2' sx={{ color: '#637381', fontSize: '12px' }}>
              {user && user?.perfil?.nombre}
            </Typography>
          </Box>
        </Box>
      </IconButton>

      <PopoverMenu width={220} open={isOpen} onClose={() => setOpen(false)} anchorEl={anchorRef.current}>
        <Box sx={{ my: 2, px: 2.5 }}>
          <Typography variant="subtitle1" noWrap>{user && user.nombres} {user && user.apellidos}</Typography>
          <Typography variant='body2' sx={{ color: 'text.secondary' }} noWrap>{user && user?.perfil?.nombre}</Typography>
        </Box>
        <Divider sx={{ my: 1 }} />
        {MENU_OPTIONS.map((option) => (
          <MenuItem key={option.label} component={Link} href={option.linkTo} onClick={() => setOpen(false)} sx={{ typography: 'body2', py: 1, px: 2.5 }}>
            <Box component={Icon} icon={option.icon} sx={{ mr: 2, width: 24, height: 24 }} />
            {option.label}
          </MenuItem>
        ))}
        <Box sx={{ p: 2, pt: 1.5 }}>
          <Button onClick={logout} fullWidth color="inherit" variant="outlined">
            {tenant.texts.logout}
          </Button>
        </Box>
      </PopoverMenu>
    </>
  );
}
