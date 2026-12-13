import PropTypes from 'prop-types';
import React, { forwardRef } from 'react';
import { Avatar } from '@mui/material';
import { styled } from '@mui/material/styles';

// ----------------------------------------------------------------------

const Root = styled(Avatar)(({ theme }) => ({
  fontWeight: theme.typography.fontWeightMedium
}));

// ----------------------------------------------------------------------

const MAvatar = forwardRef(
  ({ color = 'default', children, sx, ...other }, ref) => {
    const colorSx =
      color !== 'default'
        ? (theme) => ({
            color: `${theme.palette[color].contrastText} !important`,
            backgroundColor: `${theme.palette[color].main} !important`
          })
        : null;

    return (
      <Root
        ref={ref}
        sx={[colorSx, ...(Array.isArray(sx) ? sx : [sx])]}
        {...other}
      >
        {children}
      </Root>
    );
  }
);

MAvatar.propTypes = {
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

MAvatar.displayName = 'MAvatar';

export default MAvatar;
