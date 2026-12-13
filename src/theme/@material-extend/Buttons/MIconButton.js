import PropTypes from 'prop-types';
import React, { forwardRef } from 'react';
import { IconButton } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { ButtonAnimate } from '@/components/Animate';

// ----------------------------------------------------------------------

function buildIconButtonSx(theme, color) {
  if (color === 'white') {
    return {
      color: theme.palette.common.white,
      '&:hover': {
        backgroundColor: alpha(
          theme.palette.common.white,
          theme.palette.action.hoverOpacity
        )
      }
    };
  }

  const palette = theme.palette[color];
  return {
    color: palette.main,
    '&:hover': {
      backgroundColor: alpha(palette.main, theme.palette.action.hoverOpacity)
    }
  };
}

// ----------------------------------------------------------------------

const MIconButton = forwardRef(
  ({ color = 'default', children, sx, ...other }, ref) => {
    if (
      color === 'default' ||
      color === 'inherit' ||
      color === 'primary' ||
      color === 'secondary'
    ) {
      return (
        <ButtonAnimate>
          <IconButton ref={ref} color={color} sx={sx} {...other}>
            {children}
          </IconButton>
        </ButtonAnimate>
      );
    }

    return (
      <ButtonAnimate>
        <IconButton
          ref={ref}
          sx={[
            (theme) => buildIconButtonSx(theme, color),
            ...(Array.isArray(sx) ? sx : [sx])
          ]}
          {...other}
        >
          {children}
        </IconButton>
      </ButtonAnimate>
    );
  }
);

MIconButton.propTypes = {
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
    'error',
    'white'
  ])
};

MIconButton.displayName = 'MIconButton';

export default MIconButton;
