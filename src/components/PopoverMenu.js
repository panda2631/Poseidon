'use client';

import React from 'react';
import PropTypes from 'prop-types';
import { Popover, Box } from '@mui/material';
import { alpha } from '@mui/material/styles';

PopoverMenu.propTypes = {
  children: PropTypes.node.isRequired,
  width: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  open: PropTypes.bool,
  onClose: PropTypes.func,
  anchorEl: PropTypes.any
};

export default function PopoverMenu({ children, width, ...other }) {
  return (
    <Popover
      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      slotProps={{
        paper: {
          sx: {
            mt: 1.5,
            ml: 0.5,
            overflow: 'inherit',
            boxShadow: (theme) => theme.shadows[20],
            border: (theme) => `solid 1px ${theme.palette.grey[500_8] || theme.palette.divider}`,
            '& .arrow': {
              top: -7,
              zIndex: 1,
              width: 12,
              right: 20,
              height: 12,
              content: "''",
              position: 'absolute',
              borderRadius: '0 0 4px 0',
              transform: 'rotate(-135deg)',
              background: (theme) => theme.palette.background.paper,
              borderRight: (theme) => `solid 1px ${alpha(theme.palette.grey[500], 0.12)}`,
              borderBottom: (theme) => `solid 1px ${alpha(theme.palette.grey[500], 0.12)}`
            }
          }
        }
      }}
      {...other}
    >
      <Box component="span" className="arrow" />
      <Box sx={{ width: width, maxWidth: '100%' }}>{children}</Box>
    </Popover>
  );
}
