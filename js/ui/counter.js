import { MAX_PER_PRODUCT } from "../config.js";
import { isAvailable } from "../lib/availability.js";
import { h } from "../lib/dom.js";

// The "- 0 +" control. The same markup is used on the product cards,
// in the Christmas section and inside the cart.
export function createCounter(product) {
  return h(
    "div",
    { class: "counter", dataset: { counter: "", productId: product.id } },
    h("button", { type: "button", dataset: { action: "decrease", productId: product.id }, "aria-label": `Quitar uno de ${product.name}` }, "−"),
    h("output", {}, "0"),
    h("button", { type: "button", dataset: { action: "increase", productId: product.id }, "aria-label": `Agregar uno de ${product.name}` }, "+"),
  );
}

// Updates every counter on the page to match the cart.
export function syncCounters(cart, products, now) {
  for (const counter of document.querySelectorAll("[data-counter]")) {
    const product = products.find((item) => item.id === counter.dataset.productId);
    if (!product) continue;
    const quantity = cart[product.id] || 0;
    counter.querySelector("output").textContent = String(quantity);
    counter.querySelector("[data-action=decrease]").disabled = quantity === 0;
    counter.querySelector("[data-action=increase]").disabled =
      quantity >= MAX_PER_PRODUCT || !isAvailable(product, now);
  }
}
