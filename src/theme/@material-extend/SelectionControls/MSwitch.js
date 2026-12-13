import PropTypes from 'prop-types';
import React from 'react';
import { Switch } from '@mui/material';
import { alpha } from '@mui/material/styles';

// ----------------------------------------------------------------------

function MSwitch({ color = 'primary', sx, ...other }) {
  if (color === 'default' || color === 'primary' || color === 'secondary') {
    return <Switch color={color} sx={sx} {...other} />;
  }

  return (
    <Switch
      sx={[
        (theme) => {
          const palette = theme.palette[color];
          return {
            '& .Mui-checked': {
              color: palette.main,
              '&:hover': {
                backgroundColor: alpha(
                  palette.main,
                  theme.palette.action.hoverOpacity
                )
              }
            },
            '& .Mui-checked + .MuiSwitch-track': {
              backgroundColor: palette.main
            }
          };
        },
        ...(Array.isArray(sx) ? sx : [sx])
      ]}
      {...other}
    />
  );
}

MSwitch.propTypes = {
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

export default MSwitch;
