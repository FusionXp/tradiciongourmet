import test from "node:test";
import assert from "node:assert/strict";
import { addressFromGeocoder, buildMapsUrl, isValidCoordinate } from "../js/lib/maps.js";
import { formatEcuadorPhone, formatMoney, pluralizeProducts } from "../js/lib/format.js";

test("isValidCoordinate only accepts real numbers in range", () => {
  assert.equal(isValidCoordinate(-3.2581, -79.9554), true);
  assert.equal(isValidCoordinate(91, 0), false);
  assert.equal(isValidCoordinate(0, 181), false);
  assert.equal(isValidCoordinate("1", "2"), false);
  assert.equal(isValidCoordinate(NaN, 0), false);
});

test("buildMapsUrl uses six decimals", () => {
  assert.equal(buildMapsUrl(-3.2581, -79.9554), "https://www.google.com/maps?q=-3.258100,-79.955400");
});

test("addressFromGeocoder builds a short address and ignores bad answers", () => {
  const data = { address: { road: "Av. Bolívar", house_number: "123", suburb: "Centro", city: "Machala" } };
  assert.equal(addressFromGeocoder(data), "Av. Bolívar, 123, Centro, Machala");
  assert.equal(addressFromGeocoder({}), "");
  assert.equal(addressFromGeocoder(null), "");
  assert.equal(addressFromGeocoder({ address: "text" }), "");
  assert.equal(addressFromGeocoder({ address: { road: "<img src=x onerror=alert(1)>" } }), "<img src=x onerror=alert(1)>");
});

test("formatting helpers", () => {
  assert.equal(formatMoney(5), "$5");
  assert.equal(formatMoney(5.5), "$5.50");
  assert.equal(formatEcuadorPhone("593987558870"), "+593 98 755 8870");
  assert.equal(pluralizeProducts(1), "1 producto");
  assert.equal(pluralizeProducts(4), "4 productos");
});
