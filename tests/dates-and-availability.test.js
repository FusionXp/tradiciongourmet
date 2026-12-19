import test from "node:test";
import assert from "node:assert/strict";
import { formatIsoDate, getZonedParts, isValidIsoDate, parseOffsetMinutes, todayIsoDate } from "../js/lib/dates.js";
import { getCountdown, isAvailable, nextAvailableFrom } from "../js/lib/availability.js";
import { PRODUCTS } from "../js/data/products.js";

const christmasProduct = PRODUCTS.find((product) => product.id === "christmas-filling");
const cupcake = PRODUCTS.find((product) => product.id === "banana-cupcake");

// Ecuador is UTC-5: 2026-12-14 00:00 in Quito is 05:00 UTC.
const at = (text) => new Date(text);

test("parseOffsetMinutes reads +hh:mm and -hh:mm", () => {
  assert.equal(parseOffsetMinutes("-05:00"), -300);
  assert.equal(parseOffsetMinutes("+01:30"), 90);
  assert.throws(() => parseOffsetMinutes("-5"));
});

test("getZonedParts uses the business time zone, not the device", () => {
  // 03:00 UTC on Dec 15 is still Dec 14 at 22:00 in Ecuador.
  assert.deepEqual(getZonedParts(at("2026-12-15T03:00:00Z"), "-05:00"), { year: 2026, month: 12, day: 14 });
  assert.equal(todayIsoDate(at("2026-01-01T04:59:59Z"), "-05:00"), "2025-12-31");
});

test("isValidIsoDate rejects impossible dates", () => {
  assert.equal(isValidIsoDate("2026-12-20"), true);
  assert.equal(isValidIsoDate("2026-02-31"), false);
  assert.equal(isValidIsoDate("20/12/2026"), false);
  assert.equal(isValidIsoDate(""), false);
});

test("formatIsoDate prints day/month/year", () => {
  assert.equal(formatIsoDate("2026-12-05"), "05/12/2026");
});

test("a product without a window is always available", () => {
  assert.equal(isAvailable(cupcake, at("2026-03-01T12:00:00Z")), true);
  assert.equal(nextAvailableFrom(cupcake, at("2026-03-01T12:00:00Z")), null);
});

test("the Christmas product opens on December 14 at 00:00 Ecuador time", () => {
  assert.equal(isAvailable(christmasProduct, at("2026-12-14T04:59:59Z")), false);
  assert.equal(isAvailable(christmasProduct, at("2026-12-14T05:00:00Z")), true);
});

test("the Christmas product stays available until the end of December 31", () => {
  assert.equal(isAvailable(christmasProduct, at("2026-12-31T23:59:59-05:00")), true);
  assert.equal(isAvailable(christmasProduct, at("2027-01-01T00:00:00-05:00")), false);
});

test("it works for any year, not only 2026", () => {
  assert.equal(isAvailable(christmasProduct, at("2031-12-20T12:00:00-05:00")), true);
  assert.equal(isAvailable(christmasProduct, at("2031-06-20T12:00:00-05:00")), false);
});

test("nextAvailableFrom points to this year's date before the window and next year's after it", () => {
  assert.equal(nextAvailableFrom(christmasProduct, at("2026-11-01T12:00:00-05:00")).toISOString(), "2026-12-14T05:00:00.000Z");
  assert.equal(nextAvailableFrom(christmasProduct, at("2027-02-01T12:00:00-05:00")).toISOString(), "2027-12-14T05:00:00.000Z");
  assert.equal(nextAvailableFrom(christmasProduct, at("2026-12-20T12:00:00-05:00")), null);
});

test("getCountdown splits the time left", () => {
  const now = at("2026-12-10T00:00:00Z");
  const target = new Date(now.getTime() + ((2 * 24 + 3) * 3600 + 4 * 60 + 5) * 1000);
  assert.deepEqual(getCountdown(now, target), { done: false, days: 2, hours: 3, minutes: 4, seconds: 5 });
  assert.equal(getCountdown(target, now).done, true);
});
