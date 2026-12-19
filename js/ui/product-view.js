import { h } from "../lib/dom.js";
import { formatMoney } from "../lib/format.js";
import { createCounter } from "./counter.js";

function createProductCard(product) {
  return h(
    "article",
    { class: "product-card" },
    h(
      "div",
      { class: "photo" },
      h("img", { src: product.image, alt: product.name, width: 304, height: 380, loading: "lazy" }),
      product.isNew ? h("span", { class: "new-badge" }, "Nuevo") : null,
    ),
    h(
      "div",
      { class: "card-body" },
      h("div", { class: "title-row" }, h("h3", {}, product.name), h("span", { class: "price" }, formatMoney(product.price))),
      h("p", { class: "description" }, product.description),
      h("div", { class: "step-row" }, createCounter(product), h("span", { class: "subtotal", dataset: { subtotalFor: product.id } })),
    ),
  );
}

export function renderProductGrid(container, products) {
  container.replaceChildren(...products.map(createProductCard));
}

// Shows the line total ("$10") next to each counter in the product list.
export function renderSubtotals(cart, products) {
  for (const label of document.querySelectorAll("[data-subtotal-for]")) {
    const product = products.find((item) => item.id === label.dataset.subtotalFor);
    const quantity = cart[label.dataset.subtotalFor] || 0;
    label.textContent = product && quantity > 0 ? formatMoney(quantity * product.price) : "";
  }
}
