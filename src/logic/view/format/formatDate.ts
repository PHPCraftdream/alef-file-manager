/** Two digits with a leading zero. */
function two(value: number): string {
  return String(value).padStart(2, '0');
}

/** Local `YYYY-MM-DD HH:MM`; empty when the time is unknown. */
export function formatDate(millis: number | undefined): string {
  if (millis === undefined) return '';
  const date = new Date(millis);
  if (Number.isNaN(date.getTime())) return '';
  const day = `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
  return `${day} ${two(date.getHours())}:${two(date.getMinutes())}`;
}
