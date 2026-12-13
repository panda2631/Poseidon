'use client';

import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { Box } from '@mui/material';
import TopBar from '../DashboardLayout/TopBar';
import NavBar from '../DashboardLayout/NavBar';

const APP_BAR_MOBILE = 64;

GeneralLayout.propTypes = {
  children: PropTypes.node
};

export default function GeneralLayout({ children }) {
  const [openNav, setOpenNav] = useState(false);

  return (
    <Box sx={{ display: 'flex', minHeight: '100%', overflow: 'hidden' }}>
      <TopBar onOpenNav={() => setOpenNav(!openNav)} />
      <NavBar onCloseNav={() => setOpenNav(false)} isOpenNav={openNav} />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          backgroundColor: '#E5E8EB',
          overflow: 'auto',
          minHeight: '100%',
          paddingTop: `${APP_BAR_MOBILE + 20}px`,
          paddingBottom: '14px',
          px: { xs: 1.5, md: 3 }
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
