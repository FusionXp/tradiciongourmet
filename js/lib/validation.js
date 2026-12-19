import { LIMITS } from "../config.js";
import { isValidIsoDate } from "./dates.js";

// Control characters, invisible characters and text-direction tricks.
// eslint-disable-next-line no-control-regex -- control characters are exactly what we remove
const HIDDEN_CHARACTERS = /[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g;
// Characters that WhatsApp turns into bold, italic, strike-through or code.
const WHATSAPP_FORMATTING = /[*_~`]/g;

// Cleans free text before it goes into the WhatsApp message:
// one line only, no formatting characters, limited length.
export function sanitizeText(value, maxLength) {
  return String(value ?? "")
    .replace(HIDDEN_CHARACTERS, " ")
    .replace(WHATSAPP_FORMATTING, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

// "+593 99 123 4567" -> "0991234567"
export function normalizePhone(value) {
  let phone = String(value ?? "").replace(/[\s\-().]/g, "");
  if (phone.startsWith("+593")) phone = "0" + phone.slice(4);
  else if (/^593\d{9}$/.test(phone)) phone = "0" + phone.slice(3);
  return phone;
}

// Ecuadorian mobile number: 09 followed by 8 digits.
export function isValidPhone(phone) {
  return /^09\d{8}$/.test(phone);
}

// Checks the order form. Returns { ok, errors } where errors maps a field name to a message.
// The messages are shown to customers, so they are in Spanish.
export function validateOrder(fields, today) {
  const errors = {};

  if (fields.itemCount === 0) errors.cart = "Agrega al menos un producto";

  if (!sanitizeText(fields.name, LIMITS.name)) errors.name = "Escribe tu nombre";

  if (!isValidPhone(normalizePhone(fields.phone))) {
    errors.phone = "Escribe un celular válido, por ejemplo 0991234567";
  }

  if (!sanitizeText(fields.address, LIMITS.address) && !fields.hasLocation) {
    errors.address = "Escribe tu dirección o marca tu ubicación en el mapa";
  }

  if (!fields.date) errors.date = "Elige la fecha de entrega";
  else if (!isValidIsoDate(fields.date)) errors.date = "La fecha de entrega no es válida";
  else if (fields.date < today) errors.date = "La fecha de entrega no puede ser anterior a hoy";

  if (fields.payment !== "cash" && fields.payment !== "transfer") {
    errors.payment = "Elige cómo vas a pagar";
  }

  return { ok: Object.keys(errors).length === 0, errors };
}
