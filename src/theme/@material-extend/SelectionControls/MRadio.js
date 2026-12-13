import PropTypes from 'prop-types';
import React from 'react';
import { Radio } from '@mui/material';
import { alpha } from '@mui/material/styles';

// ----------------------------------------------------------------------

function MRadio({ color = 'primary', sx, ...other }) {
  if (color === 'default' || color === 'primary' || color === 'secondary') {
    return <Radio color={color} sx={sx} {...other} />;
  }

  return (
    <Radio
      sx={[
        (theme) => {
          const palette = theme.palette[color];
          return {
            '&.Mui-checked': {
              color: palette.main
            },
            '&:hover, &.Mui-checked:hover': {
              backgroundColor: alpha(
                palette.main,
                theme.palette.action.hoverOpacity
              )
            }
          };
        },
        ...(Array.isArray(sx) ? sx : [sx])
      ]}
      {...other}
    />
  );
}

MRadio.propTypes = {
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

export default MRadio;
