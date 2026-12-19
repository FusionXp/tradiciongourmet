import { BUSINESS_NAME, LIMITS } from "../config.js";
import { formatIsoDate } from "./dates.js";
import { formatMoney } from "./format.js";
import { getCartTotal } from "./cart.js";
import { normalizePhone, sanitizeText } from "./validation.js";

export const PAYMENT_LABELS = {
  cash: "Efectivo",
  transfer: "Transferencia bancaria (envíame los datos, por favor)",
};

// A short code so the business can tell orders apart and spot repeated ones.
export function makeOrderCode(now) {
  return "TG-" + now.getTime().toString(36).slice(-5).toUpperCase();
}

// Builds the WhatsApp text. The customer can still edit it before sending,
// so the business must always check prices and totals (see README, "Security").
export function buildOrderMessage(order) {
  const lines = order.lines.map(
    (line) => `• ${line.quantity} x ${line.product.name} = ${formatMoney(line.lineTotal)}`,
  );

  const address = sanitizeText(order.address, LIMITS.address) || "No indicada";
  const notes = sanitizeText(order.notes, LIMITS.notes) || "Ninguna";

  return [
    `*NUEVO PEDIDO - ${BUSINESS_NAME}* 🍌`,
    "",
    ...lines,
    "",
    `*TOTAL: ${formatMoney(getCartTotal(order.lines))}*`,
    "",
    `👤 Nombre: ${sanitizeText(order.name, LIMITS.name)}`,
    `📞 Teléfono: ${normalizePhone(order.phone)}`,
    `🏠 Dirección: ${address}`,
    `📍 Ubicación: ${order.mapsUrl || "No enviada"}`,
    `📅 Entrega: ${formatIsoDate(order.date)}`,
    `💳 Pago: ${PAYMENT_LABELS[order.payment]}`,
    `📝 Notas: ${notes}`,
    `🧾 Código: ${order.code}`,
  ].join("\n");
}

export function buildWhatsAppUrl(number, text) {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
