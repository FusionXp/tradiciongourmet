import { LIMITS } from "../config.js";
import { sanitizeText } from "./validation.js";

export function isValidCoordinate(lat, lon) {
  return (
    typeof lat === "number" && typeof lon === "number" &&
    Number.isFinite(lat) && Number.isFinite(lon) &&
    lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180
  );
}

// Link that the business opens to see where to deliver.
export function buildMapsUrl(lat, lon) {
  return `https://www.google.com/maps?q=${lat.toFixed(6)},${lon.toFixed(6)}`;
}

// Builds "Street 123, Neighbourhood, City" from a Nominatim reverse-geocoding answer.
// Returns "" when the answer has no usable address.
export function addressFromGeocoder(data) {
  if (!data || typeof data !== "object" || !data.address || typeof data.address !== "object") return "";
  const a = data.address;
  const parts = [a.road, a.house_number, a.neighbourhood || a.suburb, a.city || a.town || a.village];
  const text = parts.filter((part) => typeof part === "string" && part).join(", ");
  return sanitizeText(text, LIMITS.address);
}
