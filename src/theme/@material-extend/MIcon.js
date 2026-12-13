import PropTypes from 'prop-types';
import React from 'react';
import { Box } from '@mui/material';

// ----------------------------------------------------------------------

function resolveColor(theme, color) {
  switch (color) {
    case 'initial':
      return 'inherit';
    case 'action':
      return theme.palette.action.active;
    case 'disabled':
      return theme.palette.action.disabled;
    case 'primary':
      return theme.palette.primary.main;
    case 'secondary':
      return theme.palette.secondary.main;
    case 'info':
      return theme.palette.info.main;
    case 'success':
      return theme.palette.success.main;
    case 'warning':
      return theme.palette.warning.main;
    case 'error':
      return theme.palette.error.main;
    case 'paper':
      return theme.palette.background.paper;
    case 'inherit':
    default:
      return 'currentColor';
  }
}

// ----------------------------------------------------------------------

function MIcon({ src, color = 'inherit', size = 24, sx, ...other }) {
  return (
    <Box
      component="span"
      sx={[
        {
          display: 'inline-block',
          width: size,
          height: size,
          lineHeight: 0,
          WebkitMaskImage: `url(${src})`,
          maskImage: `url(${src})`,
          WebkitMaskSize: 'contain',
          maskSize: 'contain',
          WebkitMaskRepeat: 'no-repeat',
          maskRepeat: 'no-repeat',
          WebkitMaskPosition: 'center',
          maskPosition: 'center'
        },
        (theme) => ({ backgroundColor: resolveColor(theme, color) }),
        ...(Array.isArray(sx) ? sx : [sx])
      ]}
      {...other}
    />
  );
}

MIcon.propTypes = {
  src: PropTypes.string,
  sx: PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
  className: PropTypes.string,
  size: PropTypes.number,
  color: PropTypes.oneOf([
    'initial',
    'inherit',
    'action',
    'disabled',
    'primary',
    'secondary',
    'info',
    'success',
    'warning',
    'error',
    'paper'
  ])
};

export default MIcon;
