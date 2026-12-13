'use client';

import CampaignOutlinedIcon from '@mui/icons-material/CampaignOutlined';
import { IconButton, Badge } from '@mui/material';
import { useState } from 'react';
import { MenuBL } from './MenuBL';

export const ModalAvisoBL = ({ avisobl }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <IconButton sx={{ color: '#fff', paddingRight: '1rem' }} onClick={() => setIsOpen(!isOpen)}>
        <Badge badgeContent={avisobl?.contador_bl} color="error">
          <CampaignOutlinedIcon />
        </Badge>
      </IconButton>
      <MenuBL avisobl={avisobl?.data} isOpen={isOpen} setIsOpen={setIsOpen} />
    </>
  );
};
