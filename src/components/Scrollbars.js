'use client';

import React from 'react';
import PropTypes from 'prop-types';
import { alpha } from '@mui/material/styles';
import { Box } from '@mui/material';
import SimpleBarReact from 'simplebar-react';
import 'simplebar-react/dist/simplebar.min.css';

Scrollbars.propTypes = {
  children: PropTypes.node.isRequired,
  sx: PropTypes.object
};

export default function Scrollbars({ children, sx, ...other }) {
  return (
    <Box sx={{ flexGrow: 1, height: '100%', overflow: 'hidden', ...sx }}>
      <Box
        component={SimpleBarReact}
        timeout={500}
        clickOnTrack={false}
        sx={{
          maxHeight: '100%',
          '& .simplebar-scrollbar:before': {
            backgroundColor: (theme) => alpha(theme.palette.grey[600], 0.48)
          },
          '& .simplebar-scrollbar.simplebar-visible:before': { opacity: 1 },
          '& .simplebar-vertical': { width: 10 },
          '& .simplebar-horizontal .simplebar-scrollbar': { height: 6 },
          '& .simplebar-mask': { zIndex: 'inherit' },
          '& .simplebar-content-wrapper::-webkit-scrollbar': { display: 'none' }
        }}
        {...other}
      >
        {children}
      </Box>
    </Box>
  );
}
