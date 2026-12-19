'use client';

import { useEffect, useState } from 'react';
import { Grid, Typography, Box } from '@mui/material';
import QueryBuilderIcon from '@mui/icons-material/QueryBuilder';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function NotificationBox({ notification }) {
  const router = useRouter();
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
      onClick={() => { if (isVisible) router.push('/tesoreria'); }}
      sx={{
        backgroundColor: '#FFFFFF',
        color: 'black',
        zIndex: 2000,
        borderRadius: '8px',
        position: 'absolute',
        width: 244,
        bottom: '-230%',
        boxShadow: '1px 3px 15px -1px #000000',
        cursor: 'pointer',
        visibility: isVisible ? 'visible' : 'hidden',
        opacity: isVisible ? 1 : 0,
        transition: 'visibility 0.5s, opacity 0.5s linear'
      }}
    >
      <Grid container>
        <Grid item xs={11}></Grid>
        <Grid item xs={1} mt={1}>
          <CloseRoundedIcon fontSize="small" onClick={(e) => { e.stopPropagation(); setIsVisible(false); }} />
        </Grid>
        <Grid item xs={12} my={2} align="center">
          <Box component="img" src="/static/icons/Bot/icon_bot_verde.svg" alt="icon robot" sx={{ width: 48, height: 48 }} />
        </Grid>
        <Grid item xs={12} align="center">
          <Typography sx={{ fontWeight: 'bold', fontSize: '16px', color: '#00AB55' }}>Certificado encontrado</Typography>
        </Grid>
        <Grid item xs={12} align="center" my={2}>
          <Typography sx={{ fontWeight: 'normal', fontSize: { xs: '12px', lg: '14px' } }}>
            Se ha registrado exitosamente el <br /> comprobante de pago en el despacho:
          </Typography>
        </Grid>
        <Grid item xs={12} mb={2} align="center">
          <Typography><span style={{ fontWeight: 'bold', fontSize: '18px' }}>{notification?.despacho}</span></Typography>
        </Grid>
        <Grid item xs={1}></Grid>
        <Grid item xs={7}>
          <Typography my={1} sx={{ fontWeight: 'normal', fontSize: '12px' }}>
            <QueryBuilderIcon sx={{ fontSize: { xs: 12, lg: 14 }, verticalAlign: 'middle', mr: 0.5 }} />
            Justo ahora
          </Typography>
        </Grid>
        <Grid item xs={4}>
          <Typography my={1} sx={{ fontWeight: 'bold', fontSize: '12px' }}>Ir a la gestión</Typography>
        </Grid>
      </Grid>
    </Box>
  );
}
