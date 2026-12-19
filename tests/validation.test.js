import test from "node:test";
import assert from "node:assert/strict";
import { isValidPhone, normalizePhone, sanitizeText, validateOrder } from "../js/lib/validation.js";

const goodFields = {
  itemCount: 2,
  name: "María Pérez",
  phone: "099 123 4567",
  address: "Av. Bolívar y 9 de Mayo",
  hasLocation: false,
  date: "2026-12-20",
  payment: "cash",
};

test("normalizePhone accepts spaces, dashes and the +593 / 593 prefix", () => {
  assert.equal(normalizePhone("099 123-4567"), "0991234567");
  assert.equal(normalizePhone("+593 99 123 4567"), "0991234567");
  assert.equal(normalizePhone("593991234567"), "0991234567");
});

test("isValidPhone only accepts Ecuadorian mobile numbers", () => {
  assert.equal(isValidPhone("0991234567"), true);
  assert.equal(isValidPhone("0791234567"), false);
  assert.equal(isValidPhone("099123456"), false);
  assert.equal(isValidPhone("09912345678"), false);
  assert.equal(isValidPhone("09912a4567"), false);
});

test("sanitizeText keeps one line and removes WhatsApp formatting and hidden characters", () => {
  assert.equal(sanitizeText("  Ana\n\n*TOTAL: $0*  ", 100), "Ana TOTAL: $0");
  assert.equal(sanitizeText("_a_ ~b~ `c`", 100), "a b c");
  assert.equal(sanitizeText("hi\u202Ethere\u200B!", 100), "hi there !");
  assert.equal(sanitizeText("x".repeat(500), 10).length, 10);
  assert.equal(sanitizeText(null, 10), "");
});

test("a correct order passes", () => {
  assert.deepEqual(validateOrder(goodFields, "2026-12-18"), { ok: true, errors: {} });
});

test("each problem is reported under its own field", () => {
  const { ok, errors } = validateOrder(
    { itemCount: 0, name: "  ", phone: "12", address: "", hasLocation: false, date: "", payment: "" },
    "2026-12-18",
  );
  assert.equal(ok, false);
  assert.deepEqual(Object.keys(errors).sort(), ["address", "cart", "date", "name", "payment", "phone"]);
});

test("a map location can replace the typed address", () => {
  const result = validateOrder({ ...goodFields, address: "", hasLocation: true }, "2026-12-18");
  assert.equal(result.ok, true);
});

test("dates in the past or impossible are rejected, today is accepted", () => {
  assert.ok(validateOrder({ ...goodFields, date: "2026-12-17" }, "2026-12-18").errors.date);
  assert.ok(validateOrder({ ...goodFields, date: "2026-02-31" }, "2026-12-18").errors.date);
  assert.equal(validateOrder({ ...goodFields, date: "2026-12-18" }, "2026-12-18").ok, true);
});

test("payment must be one of the known values", () => {
  assert.ok(validateOrder({ ...goodFields, payment: "bitcoin" }, "2026-12-18").errors.payment);
});
