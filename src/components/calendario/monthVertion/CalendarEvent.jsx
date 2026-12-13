import { Box, Typography } from '@mui/material';

export default function CalendarEvent({ event, onClick }) {
  const {
    nombre_nave,
    din_aceptado,
    din_pendiente,
    color,
  } = event;

  return (
    <Box
      onClick={() => onClick?.(event)}
      sx={{
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: color || '#e3f2fd',
        borderRadius: 0.5,
        px: 0.75,
        py: 0.25,
        mb: 0.5,
        overflow: 'hidden',
      }}
    >
      <Typography
        variant="caption"
        sx={{
          fontWeight: 600,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {nombre_nave}
      </Typography>

      <Typography
        variant="caption"
        sx={{ ml: 1, flexShrink: 0 }}
      >
        ✅ {din_aceptado} ⏳ {din_pendiente}
      </Typography>
    </Box>
  );
}
