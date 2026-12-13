import PropTypes from 'prop-types';
import React from 'react';
import { LinearProgress } from '@mui/material';
import { darken, lighten } from '@mui/material/styles';

// ----------------------------------------------------------------------

function MLinearProgress({ sx, color = 'primary', ...other }) {
  if (color === 'primary' || color === 'secondary') {
    return <LinearProgress color={color} sx={sx} {...other} />;
  }

  return (
    <LinearProgress
      sx={[
        (theme) => {
          const isLight = theme.palette.mode === 'light';
          const palette = theme.palette[color];
          const getColor = isLight
            ? lighten(palette.main, 0.62)
            : darken(palette.main, 0.5);

          return {
            '& .MuiLinearProgress-bar': {
              backgroundColor: palette.main
            },
            '&.MuiLinearProgress-indeterminate, &.MuiLinearProgress-determinate, & .MuiLinearProgress-bar2Buffer, &.MuiLinearProgress-query': {
              backgroundColor: isLight ? palette.lighter : palette.darker
            },
            '& .MuiLinearProgress-dashed': {
              backgroundImage: `radial-gradient(${getColor} 0%, ${getColor} 16%, transparent 42%)`
            }
          };
        },
        ...(Array.isArray(sx) ? sx : [sx])
      ]}
      {...other}
    />
  );
}

MLinearProgress.propTypes = {
  sx: PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
  className: PropTypes.string,
  color: PropTypes.oneOf([
    'primary',
    'secondary',
    'info',
    'success',
    'warning',
    'error'
  ])
};

export default MLinearProgress;
