'use client';

import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { Box } from '@mui/material';
import TopBar from './TopBar';
import NavBar from './NavBar';

// ----------------------------------------------------------------------

const APP_BAR_DESKTOP = 64;

DashboardLayout.propTypes = {
  children: PropTypes.node
};

function DashboardLayout({ children }) {
  const [openNav, setOpenNav] = useState(false);

  return (
    <Box
      sx={{
        display: 'flex',
        minHeight: '100%',
        overflow: 'hidden',
        backgroundColor: 'background.default'
      }}
    >
      <TopBar onOpenNav={() => setOpenNav(!openNav)} />
      <NavBar onCloseNav={() => setOpenNav(false)} isOpenNav={openNav} />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          overflow: 'auto',
          minHeight: '100%',
          paddingTop: `${APP_BAR_DESKTOP + 23}px`,
          paddingLeft: 3,
          paddingRight: 3,
          paddingBottom: 3
        }}
      >
        {children}
      </Box>
    </Box>
  );
}

export default DashboardLayout;
