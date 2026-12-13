'use client';

import React from 'react';
import { Modal, Box, Button, Typography } from '@mui/material';

const SessionRenewalModal = ({ open, onRenew, onClose, time }) => {
  const formatTime = (milliseconds) => {
    if (milliseconds <= 0) return '00:00';
    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  return (
    <Modal open={!!open} onClose={onClose}>
      <Box sx={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', bgcolor: 'background.paper', p: 4, boxShadow: 24, borderRadius: 2, textAlign: 'center' }}>
        <Typography variant="h6" gutterBottom>Tu sesión está por expirar</Typography>
        <Typography sx={{ mb: 2 }}>Quedan menos de {formatTime(time)} minutos para que tu sesión expire. ¿Deseas renovarla?</Typography>
        <Button variant="contained" color="primary" onClick={onRenew} sx={{ mr: 1 }}>Renovar sesión</Button>
      </Box>
    </Modal>
  );
};

export default SessionRenewalModal;
