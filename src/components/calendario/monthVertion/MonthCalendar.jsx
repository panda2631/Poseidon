import { Box } from '@mui/material';
import { useState } from 'react';
import CalendarHeader from '@/components/calendario/monthVertion/CalendarHeader';
import CalendarGrid from '@/components/calendario/monthVertion/CalendarGrid';

export default function MonthCalendar({ events }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const handlePrev = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1)
    );
  };

  const handleNext = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1)
    );
  };

  return (
    <Box
      sx={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
      }}
    >
      <CalendarHeader
        currentMonth={currentMonth}
        onPrevMonth={handlePrev}
        onNextMonth={handleNext}
      />

      <CalendarGrid
        events={events}
        year={currentMonth.getFullYear()}
        month={currentMonth.getMonth()}
      />
    </Box>
  );
}
