'use client';

import PropTypes from 'prop-types';
import { Box } from '@mui/material';

// ----------------------------------------------------------------------

LoginLayout.propTypes = {
  children: PropTypes.node
};

export default function LoginLayout({ children }) {
  return (
    <Box sx={{ height: '100%' }}>
      <Box sx={{ height: '100%' }}>{children}</Box>
    </Box>
  );
}
