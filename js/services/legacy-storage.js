// The previous version of the site saved data under Spanish keys.
// This moves that data to the new keys once (after validating it) and deletes the old keys.

import { LEGACY_STORAGE_KEYS, STORAGE_KEYS } from "../config.js";
import { parseCustomer, parseSavedLocations, parseTimestamp } from "../lib/stored-data.js";

export function migrateLegacyStorage(store) {
  const customer = parseCustomer(store.read(LEGACY_STORAGE_KEYS.customer));
  if (customer && !store.read(STORAGE_KEYS.customer)) {
    store.write(STORAGE_KEYS.customer, customer);
  }

  const locations = parseSavedLocations(store.read(LEGACY_STORAGE_KEYS.locations));
  if (locations.length > 0 && !store.read(STORAGE_KEYS.locations)) {
    store.write(STORAGE_KEYS.locations, locations);
  }

  const lastOrder = parseTimestamp(store.read(LEGACY_STORAGE_KEYS.lastOrder));
  if (lastOrder && !store.read(STORAGE_KEYS.lastOrder)) {
    store.write(STORAGE_KEYS.lastOrder, lastOrder);
  }

  for (const key of Object.values(LEGACY_STORAGE_KEYS)) store.remove(key);
}
