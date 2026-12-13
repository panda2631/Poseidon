import PropTypes from 'prop-types';
import React, { forwardRef } from 'react';
import { Fab } from '@mui/material';
import { ButtonAnimate } from '@/components/Animate';

// ----------------------------------------------------------------------

function buildFabSx(theme, color) {
  const palette = theme.palette[color];
  return {
    boxShadow: theme.shadows[25][color],
    color: palette.contrastText,
    backgroundColor: palette.main,
    '&:hover': {
      backgroundColor: palette.dark
    }
  };
}

// ----------------------------------------------------------------------

const MFab = forwardRef(
  ({ color = 'primary', children, sx, ...other }, ref) => {
    if (
      color === 'default' ||
      color === 'inherit' ||
      color === 'primary' ||
      color === 'secondary'
    ) {
      return (
        <ButtonAnimate>
          <Fab ref={ref} color={color} sx={sx} {...other}>
            {children}
          </Fab>
        </ButtonAnimate>
      );
    }

    return (
      <ButtonAnimate>
        <Fab
          ref={ref}
          sx={[
            (theme) => buildFabSx(theme, color),
            ...(Array.isArray(sx) ? sx : [sx])
          ]}
          {...other}
        >
          {children}
        </Fab>
      </ButtonAnimate>
    );
  }
);

MFab.propTypes = {
  children: PropTypes.node,
  sx: PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
  className: PropTypes.string,
  color: PropTypes.oneOf([
    'default',
    'inherit',
    'primary',
    'secondary',
    'info',
    'success',
    'warning',
    'error'
  ])
};

MFab.displayName = 'MFab';

export default MFab;
