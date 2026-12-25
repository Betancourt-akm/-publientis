import React from 'react';
import './WeekTimetable.css';

// Horario de ejemplo para la portada: muestra una hora sin docente y el perfil que
// puede cubrirla. Es ilustrativo, no usa datos de instituciones ni personas reales.
const DAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie'];
const ROWS = [
  { time: '7:00', cells: ['Lenguaje 6.º A', 'Inglés 7.º B', 'Sociales 6.º A', 'Lenguaje 7.º B', 'Artística 6.º A'] },
  { time: '8:00', cells: ['Ciencias 7.º B', 'Lenguaje 6.º A', 'OPEN', 'Inglés 6.º A', 'Sociales 7.º B'] },
  { time: '9:30', cells: ['Inglés 6.º A', 'Sociales 7.º B', 'Ciencias 6.º A', 'Ed. Física 7.º B', 'Lenguaje 7.º B'] },
  { time: '10:30', cells: ['Ed. Física 7.º B', 'Ciencias 6.º A', 'Artística 7.º B', 'Sociales 6.º A', 'Inglés 7.º B'] }
];

const splitCell = (text) => {
  const at = text.search(/\d\.º/);
  return [text.slice(0, at).trim(), text.slice(at)];
};

const WeekTimetable = () => (
  <figure className="wt">
    <figcaption className="wt__caption">
      <span>Horario de la semana</span>
      <span className="wt__note">Ejemplo</span>
    </figcaption>
    <table className="wt__table">
      <thead>
        <tr>
          <th scope="col"><span className="sr-only">Hora</span></th>
          {DAYS.map((day) => <th key={day} scope="col">{day}</th>)}
        </tr>
      </thead>
      <tbody>
        {ROWS.map((row) => (
          <tr key={row.time}>
            <th scope="row">{row.time}</th>
            {row.cells.map((cell, i) => {
              if (cell === 'OPEN') {
                return (
                  <td key={DAYS[i]} className="wt__open">
                    <strong>Matemáticas</strong>
                    <span>7.º B, por cubrir</span>
                  </td>
                );
              }
              const [subject, group] = splitCell(cell);
              return (
                <td key={DAYS[i]}>
                  <strong>{subject}</strong>
                  <span>{group}</span>
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
    <div className="wt__match">
      <div>
        <p className="wt__match-title">Practicante de Licenciatura en Matemáticas</p>
        <p className="wt__match-meta">UdeA, séptimo semestre. 180 horas en aula</p>
      </div>
      <p className="wt__match-slot">Disponible mié 8:00</p>
    </div>
  </figure>
);

export default WeekTimetable;
