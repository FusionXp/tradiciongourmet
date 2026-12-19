import { CHRISTMAS_THEME, TIME_ZONE_OFFSET } from "../config.js";
import { getZonedParts, startOfDay } from "./dates.js";

// True from December 1 to January 6 (business time zone).
export function isChristmasSeason(now, offset = TIME_ZONE_OFFSET) {
  const { month, day } = getZonedParts(now, offset);
  const { from, until } = CHRISTMAS_THEME;
  const afterStart = month > from.month || (month === from.month && day >= from.day);
  const beforeEnd = month < until.month || (month === until.month && day <= until.day);
  return afterStart || beforeEnd;
}

// Text for the badge on the home page. Spanish because customers read it.
export function getChristmasBadgeText(now, offset = TIME_ZONE_OFFSET) {
  const { year, month, day } = getZonedParts(now, offset);
  if (month === 12 && day < 24) {
    const today = startOfDay(year, month, day, offset);
    const christmas = startOfDay(year, 12, 25, offset);
    const days = Math.round((christmas - today) / 86400000);
    return `🎅 Faltan ${days} días para Navidad`;
  }
  if (month === 12 && day === 24) return "🎅 ¡Mañana es Navidad!";
  if (month === 12 && day === 25) return "🎄 ¡Feliz Navidad!";
  return "✨ ¡Feliz Año Nuevo!";
}
