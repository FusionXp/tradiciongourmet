// Central settings. Change business values here and nowhere else.

export const BUSINESS_NAME = "Tradición Gourmet";

// WhatsApp number of the business, digits only, with country code.
// index.html also has it inside <noscript>; tests/consistency.test.js checks both match.
export const WHATSAPP_NUMBER = "593987558870";

export const MAX_PER_PRODUCT = 20;
export const ORDER_COOLDOWN_MS = 60 * 1000;
export const CART_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
export const MAX_SAVED_LOCATIONS = 8;

// Ecuador has no daylight saving time, so a fixed offset is enough.
export const TIME_ZONE_OFFSET = "-05:00";

// Christmas theme: from December 1 to January 6.
export const CHRISTMAS_THEME = {
  from: { month: 12, day: 1 },
  until: { month: 1, day: 6 },
};

// Maximum length of each text field (also used by the HTML maxlength attributes).
export const LIMITS = {
  name: 60,
  phone: 20,
  address: 160,
  notes: 300,
  locationName: 40,
};

// Map
export const MAP_START = { lat: -3.2581, lon: -79.9554, zoom: 15 };
export const MAP_PICK_ZOOM = 18;
export const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
export const GEOCODER_URL = "https://nominatim.openstreetmap.org/reverse";
export const GEOCODER_TIMEOUT_MS = 8000;

// Browser storage keys
export const STORAGE_KEYS = {
  cart: "tg:cart",
  draft: "tg:draft",
  customer: "tg:customer",
  locations: "tg:locations",
  lastOrder: "tg:lastOrder",
};

// Keys used by the previous version of the site, migrated once.
export const LEGACY_STORAGE_KEYS = {
  customer: "datosCliente",
  locations: "ubicaciones",
  lastOrder: "ultimoPedido",
};
