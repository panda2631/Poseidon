import { Box, IconButton, Typography } from '@mui/material';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';

export default function WeekCalendarHeader({
  currentWeek,
  onPrevWeek,
  onNextWeek,
}) {
  // lunes de la semana
  const startOfWeek = new Date(currentWeek);
  const day = startOfWeek.getDay();
  const diff = (day === 0 ? -6 : 1) - day;
  startOfWeek.setDate(startOfWeek.getDate() + diff);

  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 4);

  const label = `${startOfWeek.toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'long',
  })} – ${endOfWeek.toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })}`;

  return (
    <Box sx={{ width: '100%' }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 2,
        }}
      >
        <IconButton onClick={onPrevWeek}>
          <ChevronLeftIcon />
        </IconButton>

        <Typography
          variant="h6"
          sx={{ fontWeight: 600, textTransform: 'capitalize' }}
        >
          {label}
        </Typography>

        <IconButton onClick={onNextWeek}>
          <ChevronRightIcon />
        </IconButton>
      </Box>
    </Box>
  );
}
