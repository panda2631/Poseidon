import PropTypes from 'prop-types';
import React, { forwardRef } from 'react';
import { Chip } from '@mui/material';
import { alpha } from '@mui/material/styles';

// ----------------------------------------------------------------------

function buildColorSx(theme, color, variant, clickable, onDelete) {
  const palette = theme.palette[color];

  const filled = {
    backgroundColor: palette.main,
    color: palette.contrastText,
    '& .MuiChip-deleteIcon': {
      color: alpha(palette.contrastText, 0.7),
      '&:hover, &:active': {
        color: palette.contrastText
      }
    },
    '& .MuiChip-avatar': {
      color: palette.lighter,
      backgroundColor: palette.dark
    },
    '& .MuiChip-icon': {
      color: 'inherit'
    }
  };

  if (variant === 'outlined') {
    return {
      color: palette.main,
      border: `1px solid ${palette.main}`,
      backgroundColor: 'transparent',
      ...(clickable && {
        '&:focus, &.MuiChip-clickable:hover': {
          backgroundColor: alpha(palette.main, theme.palette.action.hoverOpacity)
        }
      }),
      '& .MuiChip-deleteIcon': {
        color: alpha(palette.main, 0.7),
        '&:hover, &:active': {
          color: palette.main
        }
      }
    };
  }

  return {
    ...filled,
    ...(clickable && {
      '&:hover, &:focus': {
        backgroundColor: alpha(
          palette.main,
          theme.palette.action.hoverOpacity
        )
      }
    }),
    ...(onDelete && {
      '&:focus': {
        backgroundColor: alpha(
          palette.main,
          theme.palette.action.focusOpacity
        )
      }
    })
  };
}

// ----------------------------------------------------------------------

const Mchip = forwardRef(
  (
    {
      color = 'default',
      variant = 'filled',
      clickable: clickableProp,
      onDelete: onDeleteProp,
      sx,
      ...other
    },
    ref
  ) => {
    if (color === 'default' || color === 'primary' || color === 'secondary') {
      return (
        <Chip
          ref={ref}
          color={color}
          variant={variant}
          clickable={clickableProp}
          onDelete={onDeleteProp}
          sx={sx}
          {...other}
        />
      );
    }

    const colorSx = (theme) =>
      buildColorSx(theme, color, variant, clickableProp, onDeleteProp);

    return (
      <Chip
        ref={ref}
        variant={variant}
        clickable={clickableProp}
        onDelete={onDeleteProp}
        sx={[colorSx, ...(Array.isArray(sx) ? sx : [sx])]}
        {...other}
      />
    );
  }
);

Mchip.propTypes = {
  sx: PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
  className: PropTypes.string,
  clickable: PropTypes.bool,
  onDelete: PropTypes.func,
  color: PropTypes.oneOf([
    'default',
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

Mchip.displayName = 'MChip';

export default Mchip;
