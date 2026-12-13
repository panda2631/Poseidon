import PropTypes from 'prop-types';
import React, { forwardRef } from 'react';
import { Button } from '@mui/material';
import { alpha } from '@mui/material/styles';

// ----------------------------------------------------------------------

function buildButtonSx(theme, color, variant) {
  const palette = theme.palette[color];

  if (color === 'white') {
    return {
      boxShadow: theme.shadows[25].z8,
      color: theme.palette.getContrastText(theme.palette.common.white),
      backgroundColor: theme.palette.common.white,
      '&:hover': {
        backgroundColor: theme.palette.grey[300]
      }
    };
  }

  if (variant === 'contained') {
    return {
      boxShadow: theme.shadows[25][color],
      color: palette.contrastText,
      backgroundColor: palette.main,
      '&:hover': {
        backgroundColor: palette.dark
      }
    };
  }

  if (variant === 'outlined') {
    return {
      color: palette.main,
      border: `1px solid ${alpha(palette.main, 0.48)}`,
      '&:hover': {
        border: `1px solid ${palette.main}`,
        backgroundColor: alpha(palette.main, theme.palette.action.hoverOpacity)
      }
    };
  }

  return {
    color: palette.main,
    '&:hover': {
      backgroundColor: alpha(palette.main, theme.palette.action.hoverOpacity)
    }
  };
}

// ----------------------------------------------------------------------

const MButton = forwardRef(
  (
    { color = 'primary', variant = 'text', children, sx, ...other },
    ref
  ) => {
    if (color === 'inherit' || color === 'primary' || color === 'secondary') {
      return (
        <Button
          ref={ref}
          color={color}
          variant={variant}
          sx={sx}
          {...other}
        >
          {children}
        </Button>
      );
    }

    return (
      <Button
        ref={ref}
        variant={variant}
        sx={[
          (theme) => buildButtonSx(theme, color, variant),
          ...(Array.isArray(sx) ? sx : [sx])
        ]}
        {...other}
      >
        {children}
      </Button>
    );
  }
);

MButton.propTypes = {
  children: PropTypes.node,
  sx: PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
  className: PropTypes.string,
  color: PropTypes.oneOf([
    'inherit',
    'primary',
    'secondary',
    'info',
    'success',
    'warning',
    'error',
    'white'
  ]),
  variant: PropTypes.oneOfType([
    PropTypes.oneOf(['contained', 'outlined', 'text']),
    PropTypes.string
  ])
};

MButton.displayName = 'MButton';

export default MButton;
