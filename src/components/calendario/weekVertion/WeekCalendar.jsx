import { Box, List, Typography } from '@mui/material';
import { useState } from 'react';

import WeekCalendarHeader from '@/components/calendario/weekVertion/CalendarHeader';
import DayRow from '@/components/calendario/weekVertion/CalendarDay';

export default function WeekCalendar({ data = [] }) {
  const [currentWeek, setCurrentWeek] = useState(new Date());

  const handlePrevWeek = () => {
    const d = new Date(currentWeek);
    d.setDate(d.getDate() - 7);
    setCurrentWeek(d);
  };

  const handleNextWeek = () => {
    const d = new Date(currentWeek);
    d.setDate(d.getDate() + 7);
    setCurrentWeek(d);
  };

  // 📌 lunes de la semana
  const startOfWeek = new Date(currentWeek);
  const day = startOfWeek.getDay();
  const diff = (day === 0 ? -6 : 1) - day;
  startOfWeek.setDate(startOfWeek.getDate() + diff);

  // lunes → viernes
  const days = Array.from({ length: 5 }).map((_, i) => {
    const date = new Date(startOfWeek);
    date.setDate(startOfWeek.getDate() + i);
    return date;
  });

  const today = new Date().toDateString();

  return (
    <Box sx={{ width: '100%' }}>
      {/* HEADER */}
      <WeekCalendarHeader
        currentWeek={currentWeek}
        onPrevWeek={handlePrevWeek}
        onNextWeek={handleNextWeek}
      />

      {/* DÍAS */}
      <List sx={{ mt: 2 }}>
        {days.map((date) => {
          const eventsForDay = data.filter(event => {
            const eventDate = new Date(event.start);
            return (
              eventDate.getFullYear() === date.getFullYear() &&
              eventDate.getMonth() === date.getMonth() &&
              eventDate.getDate() === date.getDate()
            );
          });

          const isToday = date.toDateString() === today;

          return (
            <Box
              key={date.toISOString()}
              sx={{
                mb: 3,
                p: 2,
                borderRadius: 2,
                bgcolor: isToday ? '#e0e0e0' : '#f0f0f0', // 👈 TODOS grises
              }}
            >
              {/* TÍTULO DEL DÍA */}
              <Typography
                variant="subtitle2"
                sx={{
                  mb: 1,
                  fontWeight: 600,
                  textTransform: 'capitalize',
                }}
              >
                {date.toLocaleDateString('es-ES', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                })}
              </Typography>

              {/* EVENTOS */}
              {eventsForDay.length === 0 && (
                <Typography variant="body2" color="text.disabled">
                  Sin eventos
                </Typography>
              )}

              {eventsForDay.map(event => (
                <DayRow
                  key={event.manifiesto}
                  shipName={event.nombre_nave}
                  quantity={event.din_aceptado}
                  totalQuantity={event.cantidad_despachos}
                  isHighlighted={event.din_pendiente > 0}
                />
              ))}
            </Box>
          );
        })}
      </List>
    </Box>
  );
}
