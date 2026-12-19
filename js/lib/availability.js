import { TIME_ZONE_OFFSET } from "../config.js";
import { addDays, getZonedParts, startOfDay } from "./dates.js";

// Start (included) and end (excluded) of the availability window for one year.
function getWindow(availability, year, offset) {
  const start = startOfDay(year, availability.from.month, availability.from.day, offset);
  const lastDay = startOfDay(year, availability.until.month, availability.until.day, offset);
  return { start, end: addDays(lastDay, 1) };
}

export function isAvailable(product, now, offset = TIME_ZONE_OFFSET) {
  if (!product.availability) return true;
  const { year } = getZonedParts(now, offset);
  const { start, end } = getWindow(product.availability, year, offset);
  return now >= start && now < end;
}

// The next moment the product becomes available, or null if it is available now
// (or always available).
export function nextAvailableFrom(product, now, offset = TIME_ZONE_OFFSET) {
  if (!product.availability || isAvailable(product, now, offset)) return null;
  const { year } = getZonedParts(now, offset);
  const { start } = getWindow(product.availability, year, offset);
  if (now < start) return start;
  return getWindow(product.availability, year + 1, offset).start;
}

export function getCountdown(now, target) {
  const totalSeconds = Math.max(0, Math.floor((target - now) / 1000));
  return {
    done: totalSeconds === 0,
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}
