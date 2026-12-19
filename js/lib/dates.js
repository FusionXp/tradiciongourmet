// Date helpers that always work in the business time zone (Ecuador),
// so the result does not depend on the time zone of the visitor's device.

const DAY_MS = 24 * 60 * 60 * 1000;

function pad(number) {
  return String(number).padStart(2, "0");
}

// "-05:00" -> -300
export function parseOffsetMinutes(offset) {
  const match = /^([+-])(\d{2}):(\d{2})$/.exec(offset);
  if (!match) throw new Error("Invalid time zone offset: " + offset);
  const sign = match[1] === "-" ? -1 : 1;
  return sign * (Number(match[2]) * 60 + Number(match[3]));
}

// Year, month and day of `now` in the time zone of `offset`.
export function getZonedParts(now, offset) {
  const shifted = new Date(now.getTime() + parseOffsetMinutes(offset) * 60000);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
  };
}

// The instant when a calendar day starts in the time zone of `offset`.
export function startOfDay(year, month, day, offset) {
  return new Date(`${year}-${pad(month)}-${pad(day)}T00:00:00${offset}`);
}

export function addDays(date, days) {
  return new Date(date.getTime() + days * DAY_MS);
}

// "2026-12-20"
export function toIsoDate(parts) {
  return `${parts.year}-${pad(parts.month)}-${pad(parts.day)}`;
}

export function todayIsoDate(now, offset) {
  return toIsoDate(getZonedParts(now, offset));
}

// "2026-12-20" -> true. Rejects impossible dates such as "2026-02-31".
export function isValidIsoDate(text) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!match) return false;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

// "2026-12-20" -> "20/12/2026"
export function formatIsoDate(text) {
  const [year, month, day] = text.split("-");
  return `${day}/${month}/${year}`;
}

export const MONTH_NAMES_ES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];
