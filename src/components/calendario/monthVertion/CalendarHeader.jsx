import { Box, IconButton, Typography } from '@mui/material';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';

const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

export default function CalendarHeader({
  currentMonth,
  onPrevMonth,
  onNextMonth,
}) {
  const monthLabel = currentMonth.toLocaleDateString('es-ES', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <Box sx={{ width: '100%' }}>
      {/* Navegación */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 2,
        }}
      >
        <IconButton onClick={onPrevMonth}>
          <ChevronLeftIcon />
        </IconButton>

        <Typography variant='h6' sx={{ fontWeight: 600, textTransform: 'capitalize' }}>
          {monthLabel}
        </Typography>

        <IconButton onClick={onNextMonth}>
          <ChevronRightIcon />
        </IconButton>
      </Box>

      {/* Días de la semana */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          textAlign: 'center',
          borderBottom: '1px solid #e0e0e0',
          pb: 1,
        }}
      >
        {days.map(day => (
          <Typography
            key={day}
            variant="caption"
            sx={{ fontWeight: 600, color: 'text.secondary' }}
          >
            {day}
          </Typography>
        ))}
      </Box>
    </Box>
  );
}
