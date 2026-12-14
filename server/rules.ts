const bogota = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'America/Bogota', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

export function appointmentDateError(date: string, time: string, now = new Date()): string | null {
  const [today, currentTime] = bogota.format(now).split(' ');
  const desired = new Date(date + 'T12:00:00Z');
  const lastDay = new Date(today + 'T12:00:00Z');
  lastDay.setUTCDate(lastDay.getUTCDate() + 60);
  if (date < today || (date === today && time <= currentTime)) return 'El horario debe estar en el futuro.';
  if (date > lastDay.toISOString().slice(0, 10)) return 'Selecciona una fecha dentro de los próximos 60 días.';
  if (desired.getUTCDay() === 0) return 'Las pruebas se atienden de lunes a sábado.';
  return null;
}
