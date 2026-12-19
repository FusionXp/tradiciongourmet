// Everything read from browser storage is untrusted: the user (or another script)
// could have changed it. These functions return only data of the expected shape.

import { CART_MAX_AGE_MS, LIMITS, MAX_SAVED_LOCATIONS } from "../config.js";
import { sanitizeCart } from "./cart.js";
import { isValidIsoDate } from "./dates.js";
import { isValidCoordinate } from "./maps.js";
import { normalizePhone, sanitizeText } from "./validation.js";

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function parseCartRecord(raw, products, now) {
  if (!isObject(raw) || !Number.isFinite(raw.savedAt)) return {};
  if (now.getTime() - raw.savedAt > CART_MAX_AGE_MS) return {};
  return sanitizeCart(raw.items, products, now);
}

export function parseCustomer(raw) {
  if (!isObject(raw)) return null;
  const name = sanitizeText(raw.name ?? raw.nombre, LIMITS.name);
  if (!name) return null;
  const phone = normalizePhone(raw.phone ?? raw.telefono).slice(0, LIMITS.phone);
  return { name, phone };
}

export function parseLocation(raw) {
  if (!isObject(raw)) return null;
  const lat = Number(raw.lat);
  const lon = Number(raw.lon);
  if (!isValidCoordinate(lat, lon)) return null;
  return { lat, lon };
}

export function parseSavedLocations(raw) {
  if (!Array.isArray(raw)) return [];
  const result = [];
  for (const item of raw) {
    if (!isObject(item)) continue;
    const point = parseLocation(item);
    const name = sanitizeText(item.name ?? item.nombre, LIMITS.locationName);
    if (!point || !name) continue;
    const address = sanitizeText(item.address ?? item.direccion, LIMITS.address);
    result.push({ name, address, lat: point.lat, lon: point.lon });
    if (result.length >= MAX_SAVED_LOCATIONS) break;
  }
  return result;
}

export function parseDraft(raw, today) {
  const draft = { name: "", phone: "", address: "", date: "", payment: "", notes: "", location: null };
  if (!isObject(raw)) return draft;
  draft.name = sanitizeText(raw.name, LIMITS.name);
  draft.phone = String(raw.phone ?? "").slice(0, LIMITS.phone);
  draft.address = sanitizeText(raw.address, LIMITS.address);
  draft.notes = String(raw.notes ?? "").slice(0, LIMITS.notes);
  if (typeof raw.date === "string" && isValidIsoDate(raw.date) && raw.date >= today) draft.date = raw.date;
  if (raw.payment === "cash" || raw.payment === "transfer") draft.payment = raw.payment;
  draft.location = parseLocation(raw.location);
  return draft;
}

export function parseTimestamp(raw) {
  const value = Number(raw);
  return Number.isFinite(value) && value > 0 ? value : 0;
}
