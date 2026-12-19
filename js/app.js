import {
  LIMITS, MAX_SAVED_LOCATIONS, ORDER_COOLDOWN_MS, STORAGE_KEYS, TIME_ZONE_OFFSET, WHATSAPP_NUMBER,
} from "./config.js";
import { PRODUCTS } from "./data/products.js";
import { isAvailable } from "./lib/availability.js";
import { changeQuantity, getCartCount, getCartLines, getCartTotal } from "./lib/cart.js";
import { MONTH_NAMES_ES, getZonedParts, todayIsoDate } from "./lib/dates.js";
import { byId, h } from "./lib/dom.js";
import { formatEcuadorPhone, formatMoney, pluralizeProducts } from "./lib/format.js";
import { buildMapsUrl } from "./lib/maps.js";
import { buildOrderMessage, buildWhatsAppUrl, makeOrderCode } from "./lib/message.js";
import {
  parseCartRecord, parseCustomer, parseDraft, parseSavedLocations, parseTimestamp,
} from "./lib/stored-data.js";
import { normalizePhone, sanitizeText, validateOrder } from "./lib/validation.js";
import { migrateLegacyStorage } from "./services/legacy-storage.js";
import { persistentStore, sessionStore } from "./services/storage.js";
import { clearFieldErrors, renderCartList, renderSummary, showFieldErrors } from "./ui/cart-view.js";
import { setupChristmasTheme, startOfferCountdown } from "./ui/christmas.js";
import { createCounter, syncCounters } from "./ui/counter.js";
import { createMapView } from "./ui/map-view.js";
import { setupParallax } from "./ui/parallax.js";
import { renderProductGrid, renderSubtotals } from "./ui/product-view.js";
import { clearRoute, onRouteChange, pushCartRoute, readRoute } from "./ui/router.js";
import { createToast } from "./ui/toast.js";

const gridProducts = PRODUCTS.filter((product) => product.placement === "grid");
const offerProduct = PRODUCTS.find((product) => product.placement === "offer");

// What changes while the customer uses the page.
const state = {
  cart: {},
  location: null, // { lat, lon } chosen on the map
  savedLocations: [],
  cartOpen: false,
  cartEntryPushed: false,
  addressAutofilled: false,
  scrollBeforeCart: 0,
};

const showToast = createToast(byId("toast"));

const main = document.querySelector("main");
const footer = document.querySelector("footer");
const form = byId("order-form");
const nameInput = byId("customer-name");
const phoneInput = byId("customer-phone");
const addressInput = byId("address");
const dateInput = byId("delivery-date");
const notesInput = byId("notes");
const rememberCheckbox = byId("remember-data");
const forgetDataButton = byId("forget-data");
const locationText = byId("location-text");
const defaultLocationText = locationText.textContent;
const confirmDialog = byId("confirm-dialog");

function today() {
  return todayIsoDate(new Date(), TIME_ZONE_OFFSET);
}

// ---------- cart ----------

function saveCart() {
  if (getCartCount(getCartLines(state.cart, PRODUCTS)) === 0) {
    persistentStore.remove(STORAGE_KEYS.cart);
  } else {
    persistentStore.write(STORAGE_KEYS.cart, { items: state.cart, savedAt: Date.now() });
  }
}

function changeCart(productId, delta) {
  state.cart = changeQuantity(state.cart, productId, delta, PRODUCTS, new Date());
  saveCart();
  renderAll();
}

function renderAll() {
  const now = new Date();
  const lines = getCartLines(state.cart, PRODUCTS);
  const count = getCartCount(lines);
  const total = getCartTotal(lines);

  // The cart list is rebuilt, so remember which button had the keyboard focus.
  const active = document.activeElement;
  const focused = active?.closest("#cart-list") ? { ...active.dataset } : null;

  renderCartList(byId("cart-list"), lines);
  renderSummary(byId("summary-list"), byId("summary-total"), lines, total);
  syncCounters(state.cart, PRODUCTS, now);
  renderSubtotals(state.cart, PRODUCTS);

  if (focused) {
    const selector = `#cart-list [data-action=${focused.action}][data-product-id=${focused.productId}]`;
    const button = document.querySelector(selector);
    if (button && !button.disabled) button.focus();
  }

  byId("cart-count").textContent = String(count);
  byId("peek-label").textContent = count === 0 ? "Tu pedido" : pluralizeProducts(count);
  byId("peek-total").textContent = formatMoney(total);
  byId("cart-total").textContent = formatMoney(total);
  byId("peek-bar").classList.toggle("visible", count > 0 && !state.cartOpen);
  byId("cart-bar").classList.toggle("visible", state.cartOpen);
  byId("cart-empty").hidden = count > 0;
  byId("clear-cart").hidden = count === 0;
  byId("place-order").disabled = count === 0;
}

// ---------- cart screen ----------

function showCart() {
  if (state.cartOpen) return;
  state.scrollBeforeCart = window.scrollY;
  state.cartOpen = true;
  main.hidden = true;
  footer.hidden = true;
  byId("cart-screen").hidden = false;
  renderAll();
  window.scrollTo(0, 0);
  byId("cart-heading").focus({ preventScroll: true });
}

function hideCart() {
  if (!state.cartOpen) return;
  state.cartOpen = false;
  main.hidden = false;
  footer.hidden = false;
  byId("cart-screen").hidden = true;
  renderAll();
  window.scrollTo(0, state.scrollBeforeCart);
}

function openCart() {
  if (location.hash !== "#cart") {
    pushCartRoute();
    state.cartEntryPushed = true;
  }
  showCart();
}

function closeCart() {
  if (state.cartEntryPushed) {
    state.cartEntryPushed = false;
    history.back(); // the route change handler hides the cart
    return;
  }
  clearRoute();
  hideCart();
  byId("open-cart").focus();
}

function syncWithRoute() {
  const route = readRoute();
  if (route === "cart") {
    showCart();
    return;
  }
  state.cartEntryPushed = false;
  if (state.cartOpen) {
    hideCart();
    if (route) document.getElementById(route)?.scrollIntoView();
    byId("open-cart").focus({ preventScroll: true });
  }
}

// ---------- form ----------

function readForm() {
  const payment = form.querySelector("input[name=payment]:checked");
  return {
    name: nameInput.value,
    phone: phoneInput.value,
    address: addressInput.value,
    date: dateInput.value,
    payment: payment ? payment.value : "",
    notes: notesInput.value,
  };
}

let draftTimer = null;
function saveDraft() {
  clearTimeout(draftTimer);
  sessionStore.write(STORAGE_KEYS.draft, { ...readForm(), location: state.location });
}
function saveDraftSoon() {
  clearTimeout(draftTimer);
  draftTimer = setTimeout(saveDraft, 300);
}

function restoreForm() {
  const draft = parseDraft(sessionStore.read(STORAGE_KEYS.draft), today());
  const customer = parseCustomer(persistentStore.read(STORAGE_KEYS.customer));

  nameInput.value = draft.name || customer?.name || "";
  phoneInput.value = draft.phone || customer?.phone || "";
  addressInput.value = draft.address;
  dateInput.value = draft.date;
  notesInput.value = draft.notes;
  if (draft.payment) {
    byId(draft.payment === "cash" ? "pay-cash" : "pay-transfer").checked = true;
    byId("transfer-notice").hidden = draft.payment !== "transfer";
  }
  state.location = draft.location;

  rememberCheckbox.checked = Boolean(customer);
  forgetDataButton.hidden = !customer;
}

function renderLocation() {
  const openMapButton = byId("open-map");
  if (!state.location) {
    locationText.textContent = defaultLocationText;
    openMapButton.textContent = "🗺️ Marcar mi ubicación en el mapa";
    byId("save-location-box").hidden = true;
    return;
  }
  const url = buildMapsUrl(state.location.lat, state.location.lon);
  locationText.replaceChildren(
    "✅ Ubicación marcada. ",
    h("a", { href: url, target: "_blank", rel: "noopener noreferrer" }, "Verla en Google Maps"),
  );
  openMapButton.textContent = "🗺️ Cambiar ubicación en el mapa";
  byId("save-location-box").hidden = false;
}

function renderSavedLocations() {
  const chips = state.savedLocations.map((place, index) =>
    h("button", { type: "button", dataset: { index } }, `📍 ${place.name}`),
  );
  byId("saved-location-chips").replaceChildren(...chips);
  byId("saved-locations").hidden = chips.length === 0;
}

function hideFieldError(field) {
  const errorId = field.name === "payment" ? "payment-error" : field.getAttribute("aria-describedby");
  if (!errorId) return;
  const message = document.getElementById(errorId);
  if (message) {
    message.hidden = true;
    message.textContent = "";
  }
  field.removeAttribute("aria-invalid");
}

function handleSubmit(event) {
  event.preventDefault();
  const now = new Date();

  // A seasonal product can stop being available while the page is open.
  const unavailable = getCartLines(state.cart, PRODUCTS).filter((line) => !isAvailable(line.product, now));
  if (unavailable.length > 0) {
    for (const line of unavailable) delete state.cart[line.product.id];
    saveCart();
    renderAll();
    showToast(`${unavailable[0].product.name} ya no está disponible`);
    return;
  }

  const lines = getCartLines(state.cart, PRODUCTS);
  const fields = readForm();
  const result = validateOrder(
    { ...fields, itemCount: getCartCount(lines), hasLocation: Boolean(state.location) },
    todayIsoDate(now, TIME_ZONE_OFFSET),
  );
  if (!result.ok) {
    if (result.errors.cart) showToast(result.errors.cart);
    const firstField = showFieldErrors(form, result.errors);
    if (firstField) firstField.focus();
    return;
  }
  clearFieldErrors(form);

  const waitMs = parseTimestamp(persistentStore.read(STORAGE_KEYS.lastOrder)) + ORDER_COOLDOWN_MS - now.getTime();
  if (waitMs > 0) {
    showToast(`Espera ${Math.ceil(waitMs / 1000)} segundos antes de enviar otro pedido`);
    return;
  }

  const message = buildOrderMessage({
    lines,
    name: fields.name,
    phone: fields.phone,
    address: fields.address,
    mapsUrl: state.location ? buildMapsUrl(state.location.lat, state.location.lon) : "",
    date: fields.date,
    payment: fields.payment,
    notes: fields.notes,
    code: makeOrderCode(now),
  });
  byId("order-summary").textContent = message.replace(/\*/g, "");
  byId("send-link").href = buildWhatsAppUrl(WHATSAPP_NUMBER, message);
  confirmDialog.showModal();
}

function handleSendClick() {
  persistentStore.write(STORAGE_KEYS.lastOrder, Date.now());
  if (rememberCheckbox.checked) {
    persistentStore.write(STORAGE_KEYS.customer, {
      name: sanitizeText(nameInput.value, LIMITS.name),
      phone: normalizePhone(phoneInput.value),
    });
    forgetDataButton.hidden = false;
  }
  confirmDialog.close();
  showToast("Revisa WhatsApp y envía el mensaje 😊");
}

function clearOrder() {
  state.cart = {};
  saveCart();
  renderAll();
  showToast("Vaciamos tu pedido");
}

function forgetCustomerData() {
  persistentStore.remove(STORAGE_KEYS.customer);
  nameInput.value = "";
  phoneInput.value = "";
  rememberCheckbox.checked = false;
  forgetDataButton.hidden = true;
  saveDraft();
  showToast("Borramos tus datos guardados");
}

// ---------- saved locations and map ----------

const mapView = createMapView({
  getPoint: () => state.location,
  showToast,
  onConfirm({ lat, lon, address }) {
    state.location = { lat, lon };
    if (address && (!addressInput.value.trim() || state.addressAutofilled)) {
      addressInput.value = address;
      state.addressAutofilled = true;
    }
    renderLocation();
    saveDraft();
    showToast("Ubicación marcada ✅");
  },
});

function saveCurrentLocation() {
  if (!state.location) return;
  const name = sanitizeText(byId("location-name").value, LIMITS.locationName) || "Mi ubicación";
  const place = { name, address: sanitizeText(addressInput.value, LIMITS.address), ...state.location };
  state.savedLocations = [...state.savedLocations.filter((item) => item.name !== name), place].slice(-MAX_SAVED_LOCATIONS);
  persistentStore.write(STORAGE_KEYS.locations, state.savedLocations);
  renderSavedLocations();
  showToast(`Ubicación guardada: ${name}`);
}

function useSavedLocation(index) {
  const place = state.savedLocations[index];
  if (!place) return;
  addressInput.value = place.address;
  state.addressAutofilled = false;
  state.location = { lat: place.lat, lon: place.lon };
  renderLocation();
  saveDraft();
}

function forgetLocations() {
  state.savedLocations = [];
  persistentStore.remove(STORAGE_KEYS.locations);
  renderSavedLocations();
  showToast("Borramos tus ubicaciones guardadas");
}

// ---------- start ----------

function renderStaticContent(now) {
  renderProductGrid(byId("product-grid"), gridProducts);

  const { from } = offerProduct.availability;
  byId("offer-photo").src = offerProduct.image;
  byId("offer-price").textContent = formatMoney(offerProduct.price);
  byId("offer-counter").replaceChildren(createCounter(offerProduct));
  byId("offer-subtitle").textContent =
    `${offerProduct.description}. Se puede pedir desde el ${from.day} de ${MONTH_NAMES_ES[from.month - 1]}.`;

  for (const link of document.querySelectorAll("[data-whatsapp-link]")) {
    link.href = `https://wa.me/${WHATSAPP_NUMBER}`;
    link.textContent = `💬 ${formatEcuadorPhone(WHATSAPP_NUMBER)}`;
  }

  // The cart screen shows the same privacy notice as the footer (one text, two places).
  const notice = byId("privacy").cloneNode(true);
  notice.removeAttribute("id");
  byId("cart-privacy").append(notice);

  byId("year").textContent = String(getZonedParts(now, TIME_ZONE_OFFSET).year);
  dateInput.min = todayIsoDate(now, TIME_ZONE_OFFSET);
}

function setupEvents() {
  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-action]");
    if (!button) return;
    changeCart(button.dataset.productId, button.dataset.action === "increase" ? 1 : -1);
  });

  byId("open-cart").addEventListener("click", openCart);
  byId("view-cart").addEventListener("click", openCart);
  byId("back-button").addEventListener("click", closeCart);
  byId("clear-cart").addEventListener("click", clearOrder);
  onRouteChange(syncWithRoute);

  form.addEventListener("submit", handleSubmit);
  form.addEventListener("input", (event) => {
    hideFieldError(event.target);
    saveDraftSoon();
  });
  form.addEventListener("change", (event) => {
    hideFieldError(event.target);
    if (event.target.name === "payment") byId("transfer-notice").hidden = event.target.value !== "transfer";
    saveDraftSoon();
  });
  addressInput.addEventListener("input", () => {
    state.addressAutofilled = false;
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) saveDraft();
  });

  byId("forget-data").addEventListener("click", forgetCustomerData);
  byId("open-map").addEventListener("click", (event) => mapView.open(event.currentTarget));
  byId("save-location").addEventListener("click", saveCurrentLocation);
  byId("forget-locations").addEventListener("click", forgetLocations);
  byId("saved-location-chips").addEventListener("click", (event) => {
    const chip = event.target.closest("[data-index]");
    if (chip) useSavedLocation(Number(chip.dataset.index));
  });

  byId("send-link").addEventListener("click", handleSendClick);
  byId("cancel-send").addEventListener("click", () => confirmDialog.close());
}

function start() {
  const now = new Date();
  migrateLegacyStorage(persistentStore);

  state.cart = parseCartRecord(persistentStore.read(STORAGE_KEYS.cart), PRODUCTS, now);
  state.savedLocations = parseSavedLocations(persistentStore.read(STORAGE_KEYS.locations));

  renderStaticContent(now);
  restoreForm();
  renderLocation();
  renderSavedLocations();
  setupEvents();
  setupParallax();
  setupChristmasTheme(now);
  startOfferCountdown(offerProduct, renderAll);
  renderAll();
  syncWithRoute();

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
}

start();
