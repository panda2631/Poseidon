import { Box, Typography } from '@mui/material';
import CalendarEvent from '@/components/calendario/monthVertion/CalendarEvent';

export default function CalendarDay({
  date,
  events = [],
  isCurrentMonth,
  onEventClick, // 👈 se recibe el handler
}) {
  return (
    <Box
      sx={{
        borderRight: '1px solid #e0e0e0',
        borderBottom: '1px solid #e0e0e0',
        p: 1,
        display: 'flex',
        flexDirection: 'column',
        minHeight: 120,
        boxSizing: 'border-box',
        backgroundColor: isCurrentMonth ? '#fff' : '#fafafa',
        opacity: isCurrentMonth ? 1 : 0.5,
      }}
    >
      {/* Número del día */}
      <Typography
        variant="caption"
        sx={{
          fontWeight: 600,
          mb: 0.5,
        }}
      >
        {date.getDate()}
      </Typography>

      {/* Eventos */}
      <Box sx={{ flexGrow: 1, overflow: 'hidden' }}>
        {events.map((event) => (
          <CalendarEvent
            key={event.manifiesto}
            event={event}
            onClick={onEventClick} // 👈 se pasa correctamente
          />
        ))}
      </Box>
    </Box>
  );
}
