import { h } from "../lib/dom.js";
import { formatMoney } from "../lib/format.js";
import { createCounter } from "./counter.js";

// Lines of the cart (photo, name, counter).
export function renderCartList(container, lines) {
  const items = lines.map(({ product }) =>
    h(
      "div",
      { class: "cart-item" },
      h("img", { src: product.image, alt: "", width: 64, height: 64 }),
      h("div", {}, h("strong", {}, product.name), h("span", {}, `${formatMoney(product.price)} c/u`)),
      createCounter(product),
    ),
  );
  container.replaceChildren(...items);
}

// Short summary in the side column.
export function renderSummary(list, totalElement, lines, total) {
  const items = lines.map(({ product, quantity, lineTotal }) =>
    h("li", {}, h("span", {}, `${quantity} × ${product.name}`), h("b", {}, formatMoney(lineTotal))),
  );
  list.replaceChildren(...items);
  totalElement.textContent = formatMoney(total);
}

const ERROR_FIELDS = {
  name: "customer-name",
  phone: "customer-phone",
  address: "address",
  date: "delivery-date",
  payment: "pay-cash",
};

export function clearFieldErrors(form) {
  for (const key of Object.keys(ERROR_FIELDS)) {
    const message = form.querySelector(`#${key}-error`);
    if (message) {
      message.hidden = true;
      message.textContent = "";
    }
    const field = form.querySelector(`#${ERROR_FIELDS[key]}`);
    field?.removeAttribute("aria-invalid");
  }
}

// Shows each error under its own field and returns the first invalid field.
export function showFieldErrors(form, errors) {
  clearFieldErrors(form);
  let firstField = null;
  for (const key of Object.keys(ERROR_FIELDS)) {
    if (!errors[key]) continue;
    const message = form.querySelector(`#${key}-error`);
    message.textContent = errors[key];
    message.hidden = false;
    const field = form.querySelector(`#${ERROR_FIELDS[key]}`);
    if (key !== "payment") field.setAttribute("aria-invalid", "true");
    firstField = firstField || field;
  }
  return firstField;
}
