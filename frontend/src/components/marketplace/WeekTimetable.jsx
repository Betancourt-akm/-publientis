import React from 'react';
import './WeekTimetable.css';

// Ilustración: una semana de clases con una sola hora por cubrir. No usa datos reales.
const DAYS = ['L', 'M', 'M', 'J', 'V'];
const OPEN_CELL = 7;

const WeekTimetable = () => (
  <div className="wt" role="img" aria-label="Horario de clases con una hora de Matemáticas por cubrir">
    {DAYS.map((day, i) => <span key={`day-${i}`} className="wt__day">{day}</span>)}
    {Array.from({ length: 20 }, (_, i) => (
      <span key={i} className={`wt__cell ${i === OPEN_CELL ? 'wt__cell--open' : ''}`}>
        {i === OPEN_CELL && 'Matemáticas'}
      </span>
    ))}
  </div>
);

export default WeekTimetable;
