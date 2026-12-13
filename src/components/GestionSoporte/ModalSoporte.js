'use client';

import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import { IconButton } from '@mui/material';
import { useState } from 'react';
import { MenuSoporte } from './MenuSoporte';

export const ModalSoporte = () => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <IconButton sx={{ color: '#fff', padding: '12px' }} onClick={() => setIsOpen(!isOpen)}>
        <HelpOutlineIcon fontSize="large" />
      </IconButton>
      <MenuSoporte isOpen={isOpen} setIsOpen={setIsOpen} />
    </>
  );
};
