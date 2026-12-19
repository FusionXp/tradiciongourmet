import { GEOCODER_TIMEOUT_MS, GEOCODER_URL } from "../config.js";
import { addressFromGeocoder } from "../lib/maps.js";

// Asks OpenStreetMap (Nominatim) for the address of a point.
// This sends the coordinates to openstreetmap.org, which the privacy notice explains.
// Returns "" when the lookup fails, so the customer can type the address.
export async function reverseGeocode(lat, lon, fetchFn = fetch) {
  const url = `${GEOCODER_URL}?format=jsonv2&accept-language=es&lat=${lat}&lon=${lon}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), GEOCODER_TIMEOUT_MS);
  try {
    const response = await fetchFn(url, { signal: controller.signal });
    if (!response.ok) return "";
    return addressFromGeocoder(await response.json());
  } catch {
    return "";
  } finally {
    clearTimeout(timer);
  }
}
