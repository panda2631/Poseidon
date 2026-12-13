import PropTypes from 'prop-types';
import React from 'react';
import { CircularProgress } from '@mui/material';

// ----------------------------------------------------------------------

function MCircularProgress({ color = 'primary', sx, ...other }) {
  if (color === 'inherit' || color === 'primary' || color === 'secondary') {
    return <CircularProgress color={color} sx={sx} {...other} />;
  }

  return (
    <CircularProgress
      sx={[
        (theme) => ({ color: theme.palette[color].main }),
        ...(Array.isArray(sx) ? sx : [sx])
      ]}
      {...other}
    />
  );
}

MCircularProgress.propTypes = {
  sx: PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
  className: PropTypes.string,
  color: PropTypes.oneOf([
    'inherit',
    'primary',
    'secondary',
    'info',
    'success',
    'warning',
    'error'
  ])
};

export default MCircularProgress;
