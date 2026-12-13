'use client';

import React from 'react';
import FullCalendar from '@fullcalendar/react';
import listPlugin from '@fullcalendar/list';
import dayGridPlugin from '@fullcalendar/daygrid';
import esLocale from '@fullcalendar/core/locales/es';

export default function FullCalendarBlock({ isMobile, calendarData, openModal, renderEventContent }) {
  if (isMobile) {
    return (
      <FullCalendar
        height="60vh"
        displayEventTime={false}
        eventDisplay="block"
        locale={esLocale}
        plugins={[listPlugin]}
        initialView="listWeek"
        editable={false}
        selectable={true}
        selectMirror={true}
        dayMaxEvents={true}
        weekends={true}
        headerToolbar={{ left: 'prev,next', center: 'title', right: '' }}
        eventContent={renderEventContent}
        eventClick={(e) => openModal(e.event)}
        events={calendarData}
        listDaySideFormat={{ month: 'long', day: 'numeric' }}
      />
    );
  }

  return (
    <FullCalendar
      locale={esLocale}
      initialView="dayGridMonth"
      eventDisplay="block"
      editable={false}
      selectable={true}
      selectMirror={true}
      dayMaxEvents={true}
      weekends={true}
      plugins={[dayGridPlugin]}
      eventContent={renderEventContent}
      eventClick={(e) => openModal(e.event)}
      events={calendarData}
      buttonText={{ dayGridMonth: 'mes', dayGridWeek: 'semana', dayGridDay: 'día' }}
      headerToolbar={{ left: 'prev,dayGridMonth,dayGridWeek,dayGridDay', center: 'title', right: 'today,next' }}
    />
  );
}
