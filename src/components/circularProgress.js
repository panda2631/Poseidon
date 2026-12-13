'use client';

import { CircularProgress, Box, Typography } from '@mui/material';

export function CircularProgressBasic() {
  return <CircularProgress />;
}

export default function CircularProgressWithLabel(props) {
  return (
    <Box position="relative" display="inline-flex">
      <CircularProgress variant="indeterminate" {...props} />
      <Box
        top={0}
        left={0}
        bottom={0}
        right={0}
        position="absolute"
        display="flex"
        alignItems="center"
        justifyContent="center"
      >
        <Typography fontSize="30px" variant="caption" component="div">
          {`${Math.round(props.value || 0)}%`}
        </Typography>
      </Box>
    </Box>
  );
}

export const ProgresoCircular = ({ children, ...props }) => {
  return (
    <Box position="relative" display="inline-flex">
      <CircularProgress variant='determinate' sx={{ color: '#EAEDED' }} {...props} value={100} />
      <CircularProgress
        variant="determinate"
        {...props}
        sx={{ position: 'absolute', left: 0, '& circle': { strokeLinecap: 'round' } }}
      />
      <Box
        top={0}
        left={0}
        bottom={0}
        right={0}
        position="absolute"
        display="flex"
        alignItems="center"
        justifyContent="center"
      >
        {children}
      </Box>
    </Box>
  );
};
