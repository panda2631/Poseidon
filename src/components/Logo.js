import React from 'react';
import PropTypes from 'prop-types';
import { Box } from '@mui/material';
import tenant from '@/tenants';

// ----------------------------------------------------------------------

function Logo({ src, alt, height = 40, sx, ...other }) {
  return (
    <Box
      component="img"
      alt={alt || tenant.name}
      src={src || tenant.logos.single}
      height={height}
      sx={sx}
      {...other}
    />
  );
}

Logo.propTypes = {
  src: PropTypes.string,
  alt: PropTypes.string,
  height: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  sx: PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
  className: PropTypes.string
};

export default Logo;
