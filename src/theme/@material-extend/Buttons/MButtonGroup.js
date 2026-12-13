import PropTypes from 'prop-types';
import React from 'react';
import { ButtonGroup } from '@mui/material';
import { alpha } from '@mui/material/styles';

// ----------------------------------------------------------------------

function buildGroupSx(theme, color, variant) {
  const palette = theme.palette[color];

  if (variant === 'contained') {
    return {
      boxShadow: theme.shadows[25][color],
      '& .MuiButtonGroup-grouped': {
        color: palette.contrastText,
        backgroundColor: palette.main,
        borderColor: `${palette.dark} !important`,
        '&:hover': {
          backgroundColor: palette.dark
        }
      }
    };
  }

  if (variant === 'outlined') {
    return {
      '& .MuiButtonGroup-grouped': {
        color: palette.main,
        borderColor: `${alpha(palette.main, 0.48)} !important`,
        '&:hover': {
          borderColor: `${palette.main} !important`,
          backgroundColor: alpha(
            palette.main,
            theme.palette.action.hoverOpacity
          )
        }
      }
    };
  }

  return {
    '& .MuiButtonGroup-grouped': {
      color: palette.main,
      borderColor: `${palette.main} !important`,
      '&:hover': {
        backgroundColor: alpha(palette.main, theme.palette.action.hoverOpacity)
      }
    }
  };
}

// ----------------------------------------------------------------------

function MButtonGroup({
  color = 'primary',
  variant = 'outlined',
  children,
  sx,
  ...other
}) {
  if (color === 'inherit' || color === 'primary' || color === 'secondary') {
    return (
      <ButtonGroup color={color} variant={variant} sx={sx} {...other}>
        {children}
      </ButtonGroup>
    );
  }

  return (
    <ButtonGroup
      variant={variant}
      sx={[
        (theme) => buildGroupSx(theme, color, variant),
        ...(Array.isArray(sx) ? sx : [sx])
      ]}
      {...other}
    >
      {children}
    </ButtonGroup>
  );
}

MButtonGroup.propTypes = {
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
    'error'
  ]),
  variant: PropTypes.oneOfType([
    PropTypes.oneOf(['contained', 'outlined', 'text']),
    PropTypes.string
  ])
};

export default MButtonGroup;
