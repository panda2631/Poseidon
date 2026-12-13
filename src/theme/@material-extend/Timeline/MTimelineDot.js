import PropTypes from 'prop-types';
import React from 'react';
import { Box } from '@mui/material';

// ----------------------------------------------------------------------

function MTimelineDot({
  color = 'grey',
  variant = 'filled',
  sx,
  ...other
}) {
  return (
    <Box
      component="span"
      sx={[
        {
          display: 'inline-block',
          flexShrink: 0,
          width: 12,
          height: 12,
          borderRadius: '50%',
          backgroundColor: 'grey.500'
        },
        (theme) => {
          if (
            color === 'grey' ||
            color === 'inherit' ||
            color === 'primary' ||
            color === 'secondary'
          ) {
            return color === 'grey'
              ? null
              : { backgroundColor: theme.palette[color].main };
          }

          const palette = theme.palette[color];
          return variant === 'outlined'
            ? {
                backgroundColor: 'transparent',
                border: `2px solid ${palette.main}`
              }
            : { backgroundColor: palette.main };
        },
        ...(Array.isArray(sx) ? sx : [sx])
      ]}
      {...other}
    />
  );
}

MTimelineDot.propTypes = {
  sx: PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
  className: PropTypes.string,
  color: PropTypes.oneOf([
    'grey',
    'inherit',
    'primary',
    'secondary',
    'info',
    'success',
    'warning',
    'error'
  ]),
  variant: PropTypes.oneOfType([
    PropTypes.oneOf(['filled', 'outlined']),
    PropTypes.string
  ])
};

export default MTimelineDot;
