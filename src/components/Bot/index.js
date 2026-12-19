'use client';

import Image from 'next/image';

import { Chip, Grid, Typography } from '@mui/material';

import botIcon from '@/icons/Bot/bot.svg';
import { container_shadow } from '@/views/DespachoController';

import ModalBot from '../ModalBot';

const pendiente = {
  backgroundColor: '#ffdad9',
  color: '#ff4942',
  fontWeight: 'bold'
};
const aprobada = {
  backgroundColor: '#cceedd',
  color: '#00AB55',
  fontWeight: 'bold'
};

const Bot = ({ bot }) => (
  <Grid item xs={12} md={3.8} lg={2.8} mx={1} sx={{ ...container_shadow }}>
    <Grid container>
      <Grid item xs={12} mt={2} align="center">
        <Image src={botIcon} alt="bot icon" width={41} height={40} />
      </Grid>
      <Grid item xs={12} mt={1} align="center">
        <Typography sx={{ fontWeight: 'bold' }}>BOT CONTROLLER</Typography>
      </Grid>
      <Grid item xs={12} my={2} align="center">
        <Chip
          variant="filled"
          sx={
            bot
              ? { ...aprobada, minWidth: '87px' }
              : { ...pendiente, minWidth: '87px' }
          }
          label={bot ? 'Operativo' : 'Error'}
        />
      </Grid>
      <Grid item xs={12} align="center" sx={{ borderBottom: '2px solid #f3f4f5' }}>
        <Typography sx={{ fontWeight: 'bold', mb: 1 }}>Última revisión</Typography>
        <Typography sx={{ pb: 3 }}>{new Date().toLocaleString()}</Typography>
      </Grid>
      <Grid item xs={12} align="center" mb={3} mt={2}>
        <Typography sx={{ px: 4, fontSize: { xs: '14px', lg: '16px' } }}>
          Obtención de entrega contenedores TPS (Tarjetón. Fecha, Hora, Máquina,
          IMO, Contenedores)
        </Typography>
      </Grid>
      <Grid item xs={12} align="center" mb={2}>
        <ModalBot />
      </Grid>
    </Grid>
  </Grid>
);

export default Bot;
