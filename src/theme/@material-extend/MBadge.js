import PropTypes from 'prop-types';
import React, { forwardRef } from 'react';
import { Badge } from '@mui/material';

// ----------------------------------------------------------------------

const MBadge = forwardRef(
  ({ color = 'default', children, sx, ...other }, ref) => {
    const isStandard =
      color === 'default' ||
      color === 'error' ||
      color === 'primary' ||
      color === 'secondary';

    if (isStandard) {
      return (
        <Badge ref={ref} color={color} sx={sx} {...other}>
          {children}
        </Badge>
      );
    }

    const colorSx = (theme) => ({
      '& .MuiBadge-badge': {
        color: theme.palette[color].contrastText,
        backgroundColor: theme.palette[color].main
      }
    });

    return (
      <Badge ref={ref} sx={[colorSx, ...(Array.isArray(sx) ? sx : [sx])]} {...other}>
        {children}
      </Badge>
    );
  }
);

MBadge.propTypes = {
  children: PropTypes.node,
  sx: PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
  className: PropTypes.string,
  color: PropTypes.oneOf([
    'default',
    'primary',
    'secondary',
    'info',
    'success',
    'warning',
    'error'
  ])
};

MBadge.displayName = 'MBadge';

export default MBadge;
