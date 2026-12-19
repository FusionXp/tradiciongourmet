// Tiny hash router. The only "page" with its own address is the cart (#cart);
// the rest are sections of the home page. Any other hash is cleaned from the address bar.

const SECTIONS = ["top", "products", "how-to-order", "christmas-offer"];
const CART = "cart";

// Addresses used by the previous Spanish version of the site.
const LEGACY_HASHES = new Map([
  ["inicio", "top"],
  ["productos", "products"],
  ["como", "how-to-order"],
  ["navidad", "christmas-offer"],
]);

function cleanUrl(hash) {
  const url = location.pathname + location.search + (hash ? `#${hash}` : "");
  history.replaceState(null, "", url);
}

// Reads the current hash and returns a safe route name: "cart", a section id or "".
export function readRoute() {
  let name = location.hash.slice(1);
  try {
    name = decodeURIComponent(name);
  } catch {
    name = "?";
  }
  if (name === "") return "";
  if (LEGACY_HASHES.has(name)) {
    name = LEGACY_HASHES.get(name);
    cleanUrl(name);
  }
  if (name === CART || SECTIONS.includes(name)) return name;
  cleanUrl("");
  return "";
}

// Adds the cart to the browser history, so the phone's back button closes it.
export function pushCartRoute() {
  history.pushState(null, "", `#${CART}`);
}

// Removes any hash from the address bar without adding a history entry.
export function clearRoute() {
  cleanUrl("");
}

export function onRouteChange(callback) {
  window.addEventListener("popstate", callback);
  window.addEventListener("hashchange", callback);
}
