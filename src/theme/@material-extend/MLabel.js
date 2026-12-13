import PropTypes from 'prop-types';
import React from 'react';
import { Box } from '@mui/material';
import { alpha } from '@mui/material/styles';

// ----------------------------------------------------------------------

function labelSx(theme, color, variant) {
  const isLight = theme.palette.mode === 'light';
  const palette = theme.palette[color];

  if (variant === 'filled') {
    return {
      color: palette.contrastText,
      backgroundColor: palette.main
    };
  }

  if (variant === 'outlined') {
    return {
      color: palette.main,
      border: `1px solid ${palette.main}`
    };
  }

  return {
    color: palette[isLight ? 'dark' : 'light'],
    backgroundColor: alpha(palette.main, 0.16)
  };
}

// ----------------------------------------------------------------------

function MLabel({ color = 'default', variant = 'ghost', children, sx, ...other }) {
  return (
    <Box
      component="span"
      sx={[
        (theme) => ({
          height: 22,
          minWidth: 22,
          lineHeight: 0,
          borderRadius: 8,
          cursor: 'default',
          alignItems: 'center',
          whiteSpace: 'nowrap',
          display: 'inline-flex',
          justifyContent: 'center',
          padding: theme.spacing(0, 1),
          color: theme.palette.grey[800],
          fontSize: theme.typography.pxToRem(12),
          fontFamily: theme.typography.fontFamily,
          backgroundColor: theme.palette.grey[300],
          fontWeight: theme.typography.fontWeightBold,
          ...(variant === 'outlined' && {
            backgroundColor: 'transparent',
            color: theme.palette.text.primary,
            border: `1px solid ${theme.palette.grey[500_32]}`
          }),
          ...(variant === 'ghost' && {
            color:
              theme.palette.mode === 'light'
                ? theme.palette.text.secondary
                : theme.palette.common.white,
            backgroundColor: theme.palette.grey[500_16]
          })
        }),
        color !== 'default' && ((theme) => labelSx(theme, color, variant)),
        ...(Array.isArray(sx) ? sx : [sx])
      ]}
      {...other}
    >
      {children}
    </Box>
  );
}

MLabel.propTypes = {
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
    'error'
  ]),
  variant: PropTypes.oneOf(['filled', 'outlined', 'ghost'])
};

export default MLabel;
