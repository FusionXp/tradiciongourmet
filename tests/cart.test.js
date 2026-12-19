import test from "node:test";
import assert from "node:assert/strict";
import { changeQuantity, getCartCount, getCartLines, getCartTotal, sanitizeCart } from "../js/lib/cart.js";
import { MAX_PER_PRODUCT } from "../js/config.js";
import { PRODUCTS } from "../js/data/products.js";

const NOV = new Date("2026-11-20T12:00:00-05:00");
const DEC = new Date("2026-12-20T12:00:00-05:00");

test("adding and removing keeps the quantity between 0 and the maximum", () => {
  let cart = {};
  cart = changeQuantity(cart, "simple-cake", 1, PRODUCTS, NOV);
  cart = changeQuantity(cart, "simple-cake", 1, PRODUCTS, NOV);
  assert.deepEqual(cart, { "simple-cake": 2 });

  for (let i = 0; i < 30; i++) cart = changeQuantity(cart, "simple-cake", 1, PRODUCTS, NOV);
  assert.equal(cart["simple-cake"], MAX_PER_PRODUCT);

  for (let i = 0; i < 30; i++) cart = changeQuantity(cart, "simple-cake", -1, PRODUCTS, NOV);
  assert.deepEqual(cart, {});
});

test("changeQuantity does not change the cart it receives", () => {
  const original = { "simple-cake": 1 };
  changeQuantity(original, "simple-cake", 1, PRODUCTS, NOV);
  assert.deepEqual(original, { "simple-cake": 1 });
});

test("an unknown product id is ignored", () => {
  assert.deepEqual(changeQuantity({}, "does-not-exist", 1, PRODUCTS, NOV), {});
});

test("a product that is not available yet cannot be added", () => {
  assert.deepEqual(changeQuantity({}, "christmas-filling", 1, PRODUCTS, NOV), {});
  assert.deepEqual(changeQuantity({}, "christmas-filling", 1, PRODUCTS, DEC), { "christmas-filling": 1 });
});

test("lines, count and total", () => {
  const cart = { "banana-cupcake": 3, "special-cake": 2 };
  const lines = getCartLines(cart, PRODUCTS);
  assert.equal(lines.length, 2);
  assert.equal(getCartCount(lines), 5);
  assert.equal(getCartTotal(lines), 3 * 1 + 2 * 8);
});

test("sanitizeCart drops anything that is not a valid quantity of a known product", () => {
  const raw = {
    "simple-cake": 2,
    "complete-cake": 9999,
    "special-cake": -1,
    "banana-cupcake": "3",
    "christmas-filling": 1,
    "__proto__": 5,
    "hacker-cake": 1,
  };
  assert.deepEqual(sanitizeCart(raw, PRODUCTS, NOV), { "simple-cake": 2, "complete-cake": MAX_PER_PRODUCT });
  assert.deepEqual(sanitizeCart("text", PRODUCTS, NOV), {});
  assert.deepEqual(sanitizeCart(null, PRODUCTS, NOV), {});
  assert.deepEqual(sanitizeCart([1, 2], PRODUCTS, NOV), {});
});
