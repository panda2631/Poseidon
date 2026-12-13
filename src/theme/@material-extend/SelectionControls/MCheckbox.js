import PropTypes from 'prop-types';
import React, { forwardRef } from 'react';
import { Checkbox } from '@mui/material';
import { alpha } from '@mui/material/styles';

// ----------------------------------------------------------------------

const MCheckbox = forwardRef(
  ({ color = 'primary', sx, ...other }, ref) => {
    if (color === 'default' || color === 'primary' || color === 'secondary') {
      return <Checkbox ref={ref} color={color} sx={sx} {...other} />;
    }

    return (
      <Checkbox
        ref={ref}
        sx={[
          (theme) => {
            const palette = theme.palette[color];
            return {
              '&.Mui-checked': {
                color: palette.main
              },
              '&.MuiCheckbox-indeterminate': {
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
);

MCheckbox.propTypes = {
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

MCheckbox.displayName = 'MCheckbox';

export default MCheckbox;
