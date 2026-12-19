import test from "node:test";
import assert from "node:assert/strict";
import { getChristmasBadgeText, isChristmasSeason } from "../js/lib/season.js";

const day = (text) => new Date(`${text}T12:00:00-05:00`);

test("the Christmas theme runs from December 1 to January 6", () => {
  assert.equal(isChristmasSeason(day("2026-11-30")), false);
  assert.equal(isChristmasSeason(day("2026-12-01")), true);
  assert.equal(isChristmasSeason(day("2026-12-25")), true);
  assert.equal(isChristmasSeason(day("2027-01-06")), true);
  assert.equal(isChristmasSeason(day("2027-01-07")), false);
  assert.equal(isChristmasSeason(day("2027-07-15")), false);
});

test("the badge text changes with the date", () => {
  assert.equal(getChristmasBadgeText(day("2026-12-18")), "🎅 Faltan 7 días para Navidad");
  assert.equal(getChristmasBadgeText(day("2026-12-24")), "🎅 ¡Mañana es Navidad!");
  assert.equal(getChristmasBadgeText(day("2026-12-25")), "🎄 ¡Feliz Navidad!");
  assert.equal(getChristmasBadgeText(day("2027-01-02")), "✨ ¡Feliz Año Nuevo!");
});
