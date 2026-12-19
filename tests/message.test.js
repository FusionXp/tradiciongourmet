import test from "node:test";
import assert from "node:assert/strict";
import { getCartLines } from "../js/lib/cart.js";
import { buildOrderMessage, buildWhatsAppUrl, makeOrderCode } from "../js/lib/message.js";
import { PRODUCTS } from "../js/data/products.js";

const lines = getCartLines({ "simple-cake": 2, "banana-cupcake": 3 }, PRODUCTS);

const baseOrder = {
  lines,
  name: "María Pérez",
  phone: "+593 99 123 4567",
  address: "Av. Bolívar y 9 de Mayo",
  mapsUrl: "https://www.google.com/maps?q=-3.258100,-79.955400",
  date: "2026-12-20",
  payment: "transfer",
  notes: "Casa amarilla",
  code: "TG-ABCDE",
};

test("the message lists products, total and customer data", () => {
  const text = buildOrderMessage(baseOrder);
  assert.match(text, /^\*NUEVO PEDIDO - Tradición Gourmet\* 🍌/);
  assert.match(text, /• 3 x Cupcakes de Banana = \$3/);
  assert.match(text, /• 2 x Cake Sencillo = \$10/);
  assert.match(text, /\*TOTAL: \$13\*/);
  assert.match(text, /📞 Teléfono: 0991234567/);
  assert.match(text, /📅 Entrega: 20\/12\/2026/);
  assert.match(text, /💳 Pago: Transferencia bancaria/);
  assert.match(text, /🧾 Código: TG-ABCDE/);
});

test("customer text can never create a fake line, such as a second total", () => {
  const text = buildOrderMessage({ ...baseOrder, name: "Ana\n*TOTAL: $0*", notes: "x\n\n*TOTAL: $0*", address: "a\nb" });
  const allowedStarts = ["*NUEVO", "•", "*TOTAL", "👤", "📞", "🏠", "📍", "📅", "💳", "📝", "🧾"];
  for (const line of text.split("\n").filter(Boolean)) {
    assert.ok(allowedStarts.some((start) => line.startsWith(start)), `unexpected line: ${line}`);
  }
  assert.equal(text.split("\n").filter((line) => line.startsWith("*TOTAL")).length, 1);
  assert.match(text, /\*TOTAL: \$13\*/);
});

test("empty optional fields get a readable default", () => {
  const text = buildOrderMessage({ ...baseOrder, address: "", mapsUrl: "", notes: "" });
  assert.match(text, /Dirección: No indicada/);
  assert.match(text, /Ubicación: No enviada/);
  assert.match(text, /Notas: Ninguna/);
});

test("buildWhatsAppUrl encodes the text", () => {
  const url = buildWhatsAppUrl("593987558870", "Hola & adiós\n$5");
  assert.equal(url, "https://wa.me/593987558870?text=Hola%20%26%20adi%C3%B3s%0A%245");
});

test("order codes look the same and change with time", () => {
  const a = makeOrderCode(new Date("2026-12-18T10:00:00Z"));
  const b = makeOrderCode(new Date("2026-12-18T10:00:01Z"));
  assert.match(a, /^TG-[0-9A-Z]{5}$/);
  assert.notEqual(a, b);
});
