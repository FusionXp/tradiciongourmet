import test from "node:test";
import assert from "node:assert/strict";
import { createStore } from "../js/services/storage.js";
import { migrateLegacyStorage } from "../js/services/legacy-storage.js";
import { STORAGE_KEYS } from "../js/config.js";
import { PRODUCTS } from "../js/data/products.js";
import {
  parseCartRecord, parseCustomer, parseDraft, parseSavedLocations, parseTimestamp,
} from "../js/lib/stored-data.js";

const NOW = new Date("2026-11-20T12:00:00-05:00");

function fakeBackend(initial = {}) {
  const data = { ...initial };
  return {
    data,
    getItem: (key) => (key in data ? data[key] : null),
    setItem: (key, value) => { data[key] = String(value); },
    removeItem: (key) => { delete data[key]; },
  };
}

test("the store survives broken JSON and blocked storage", () => {
  const broken = createStore(() => fakeBackend({ a: "{not json" }));
  assert.equal(broken.read("a"), null);

  const blocked = createStore(() => { throw new Error("SecurityError"); });
  assert.equal(blocked.read("a"), null);
  assert.doesNotThrow(() => blocked.write("a", 1));
  assert.doesNotThrow(() => blocked.remove("a"));
});

test("the store saves and reads JSON", () => {
  const store = createStore(() => backend);
  const backend = fakeBackend();
  store.write("k", { a: 1 });
  assert.deepEqual(store.read("k"), { a: 1 });
  store.remove("k");
  assert.equal(store.read("k"), null);
});

test("a saved cart is checked and expires after a week", () => {
  const fresh = { items: { "simple-cake": 2, "hack": 1 }, savedAt: NOW.getTime() - 1000 };
  assert.deepEqual(parseCartRecord(fresh, PRODUCTS, NOW), { "simple-cake": 2 });

  const old = { items: { "simple-cake": 2 }, savedAt: NOW.getTime() - 8 * 24 * 3600 * 1000 };
  assert.deepEqual(parseCartRecord(old, PRODUCTS, NOW), {});
  assert.deepEqual(parseCartRecord("nope", PRODUCTS, NOW), {});
  assert.deepEqual(parseCartRecord({ items: { "simple-cake": 2 } }, PRODUCTS, NOW), {});
});

test("saved customer data must have a name", () => {
  assert.deepEqual(parseCustomer({ name: "Ana", phone: "0991234567" }), { name: "Ana", phone: "0991234567" });
  assert.deepEqual(parseCustomer({ nombre: "Luis", telefono: "0991234567" }), { name: "Luis", phone: "0991234567" });
  assert.equal(parseCustomer({ phone: "0991234567" }), null);
  assert.equal(parseCustomer("text"), null);
});

test("saved locations: bad coordinates, empty names and extra entries are dropped", () => {
  const raw = [
    { name: "Casa", address: "Calle 1", lat: -3.25, lon: -79.95 },
    { name: "Roto", lat: 999, lon: 0 },
    { name: "", lat: 1, lon: 1 },
    { name: "<img src=x onerror=alert(1)>", lat: "2", lon: "3" },
    "text",
  ];
  const result = parseSavedLocations(raw);
  assert.equal(result.length, 2);
  assert.equal(result[0].name, "Casa");
  assert.equal(result[1].lat, 2);
  assert.deepEqual(parseSavedLocations({ not: "a list" }), []);
});

test("a draft keeps only valid values", () => {
  const draft = parseDraft(
    { name: "Ana", phone: "099", address: "Calle", date: "2026-11-01", payment: "gold", notes: "n", location: { lat: 1, lon: 500 } },
    "2026-11-20",
  );
  assert.equal(draft.date, "");
  assert.equal(draft.payment, "");
  assert.equal(draft.location, null);
  assert.equal(draft.name, "Ana");
  assert.equal(parseDraft({ date: "2026-12-01", payment: "cash" }, "2026-11-20").date, "2026-12-01");
});

test("parseTimestamp", () => {
  assert.equal(parseTimestamp("1700000000000"), 1700000000000);
  assert.equal(parseTimestamp("abc"), 0);
  assert.equal(parseTimestamp(null), 0);
});

test("legacy Spanish keys are moved to the new keys and removed", () => {
  const backend = fakeBackend({
    datosCliente: JSON.stringify({ nombre: "Ana", telefono: "0991234567" }),
    ubicaciones: JSON.stringify([{ nombre: "Casa", direccion: "Calle 1", lat: "-3.25", lon: "-79.95" }]),
    ultimoPedido: JSON.stringify(1700000000000),
  });
  const store = createStore(() => backend);
  migrateLegacyStorage(store);

  assert.deepEqual(store.read(STORAGE_KEYS.customer), { name: "Ana", phone: "0991234567" });
  assert.equal(store.read(STORAGE_KEYS.locations)[0].name, "Casa");
  assert.equal(store.read(STORAGE_KEYS.lastOrder), 1700000000000);
  assert.deepEqual(Object.keys(backend.data).filter((key) => !key.startsWith("tg:")), []);
});

test("migration does not overwrite data already saved with the new keys", () => {
  const backend = fakeBackend({
    datosCliente: JSON.stringify({ nombre: "Viejo", telefono: "0990000000" }),
    "tg:customer": JSON.stringify({ name: "Nuevo", phone: "0991111111" }),
  });
  const store = createStore(() => backend);
  migrateLegacyStorage(store);
  assert.equal(store.read(STORAGE_KEYS.customer).name, "Nuevo");
});
