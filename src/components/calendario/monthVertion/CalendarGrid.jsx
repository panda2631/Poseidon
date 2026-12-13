import { Box } from '@mui/material';
import { useState } from 'react';
import CalendarDay from '@/components/calendario/monthVertion/CalendarDay';
import CalendarEventModal from '@/components/calendario/monthVertion/CalendarEventModal';

export default function CalendarGrid({ year, month, events = [] }) {
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [open, setOpen] = useState(false);

  const firstDayOfMonth = new Date(year, month, 1);

  const startOffset = (firstDayOfMonth.getDay() + 6) % 7;

  const startDate = new Date(year, month, 1 - startOffset);

  const days = Array.from({ length: 42 }).map((_, index) => {
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + index);

    const isCurrentMonth = date.getMonth() === month;

    const eventsForDay = events.filter((event) => {
      const eventDate = new Date(event.start);

      return (
        eventDate.getFullYear() === date.getFullYear() &&
        eventDate.getMonth() === date.getMonth() &&
        eventDate.getDate() === date.getDate()
      );
    });

    return { date, isCurrentMonth, eventsForDay };
  });

  const handleSelectEvent = (event) => {
    setSelectedEvent(event);
    setOpen(true);
  };

  return (
    <>
      <Box
        sx={{
          width: '100%',
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gridAutoRows: 'minmax(120px, auto)',
          borderLeft: '1px solid #e0e0e0',
          borderTop: '1px solid #e0e0e0',
        }}
      >
        {days.map(({ date, isCurrentMonth, eventsForDay }, index) => (
          <CalendarDay
            key={index}
            date={date}
            events={eventsForDay}
            isCurrentMonth={isCurrentMonth}
            onEventClick={handleSelectEvent}
          />
        ))}
      </Box>

      <CalendarEventModal
        open={open}
        event={selectedEvent}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
