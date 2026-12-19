import { MAX_PER_PRODUCT } from "../config.js";
import { isAvailable } from "./availability.js";

// A cart is a plain object: { [productId]: quantity }.
// Every function returns a new cart and never changes the one it receives.

export function findProduct(products, productId) {
  return products.find((product) => product.id === productId) || null;
}

export function changeQuantity(cart, productId, delta, products, now) {
  const product = findProduct(products, productId);
  if (!product) return cart;
  if (delta > 0 && !isAvailable(product, now)) return cart;

  const current = cart[productId] || 0;
  const next = Math.min(MAX_PER_PRODUCT, Math.max(0, current + delta));
  const copy = { ...cart };
  if (next === 0) delete copy[productId];
  else copy[productId] = next;
  return copy;
}

// One line for each product in the cart, in catalog order.
export function getCartLines(cart, products) {
  const lines = [];
  for (const product of products) {
    const quantity = cart[product.id] || 0;
    if (quantity > 0) {
      lines.push({ product, quantity, lineTotal: quantity * product.price });
    }
  }
  return lines;
}

export function getCartCount(lines) {
  return lines.reduce((sum, line) => sum + line.quantity, 0);
}

export function getCartTotal(lines) {
  return lines.reduce((sum, line) => sum + line.lineTotal, 0);
}

// Turns anything read from storage into a safe cart:
// unknown products, bad quantities and unavailable products are dropped.
export function sanitizeCart(raw, products, now) {
  const cart = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return cart;
  for (const product of products) {
    const quantity = raw[product.id];
    if (!Number.isInteger(quantity) || quantity < 1) continue;
    if (!isAvailable(product, now)) continue;
    cart[product.id] = Math.min(quantity, MAX_PER_PRODUCT);
  }
  return cart;
}
