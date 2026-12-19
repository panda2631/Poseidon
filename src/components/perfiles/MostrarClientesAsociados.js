'use client';

import { useState } from 'react';

import { Box, Chip, Divider, Modal, Typography } from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';

const styleBox = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: '30vw',
  minHeight: '30vh',
  bgcolor: 'background.paper',
  boxShadow: 24,
  p: 4,
  borderRadius: '8px'
};

const MostrarClientesAsociados = ({ empresasAsociadas }) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Chip
        variant="outlined"
        color="primary"
        onClick={() => setOpen(true)}
        label={
          <Box display="flex" justifyContent="center" alignItems="center">
            <Typography fontSize={12} fontWeight="bold" sx={{ mr: 0.5 }}>
              Clientes Asociados
            </Typography>
            <VisibilityIcon />
          </Box>
        }
      />

      <Modal open={open} onClose={() => setOpen(false)}>
        <Box sx={styleBox}>
          <Box sx={{ maxHeight: '86vh', overflowY: 'auto' }}>
            <Box sx={{ mb: 2 }} textAlign="center">
              <Typography variant="h4">Lista de Clientes Asociados</Typography>
              <Divider />
            </Box>
            <Box>
              {empresasAsociadas?.map((empresa, index) => (
                <Typography
                  key={`${empresa.cliente}-${index}`}
                  sx={{ backgroundColor: '#cceedd', borderRadius: '8px', mt: 0.5, p: 1 }}
                  display="flex"
                  justifyContent="center"
                  alignItems="center"
                >
                  {empresa.cliente}
                </Typography>
              ))}
            </Box>
          </Box>
        </Box>
      </Modal>
    </>
  );
};

export default MostrarClientesAsociados;
