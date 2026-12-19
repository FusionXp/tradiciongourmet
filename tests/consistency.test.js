// Checks that the files of the project agree with each other.
import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, existsSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { WHATSAPP_NUMBER } from "../js/config.js";

const root = new URL("..", import.meta.url).pathname;
const read = (path) => readFileSync(join(root, path), "utf8");
const html = read("index.html");

function listFiles(dir) {
  return readdirSync(join(root, dir)).flatMap((name) => {
    const path = join(dir, name);
    return statSync(join(root, path)).isDirectory() ? listFiles(path) : [path];
  });
}

test("every element id used by the JavaScript exists in index.html", () => {
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]));
  const missing = [];
  for (const file of listFiles("js").filter((path) => path.endsWith(".js"))) {
    for (const match of read(file).matchAll(/byId\("([^"]+)"\)/g)) {
      if (!ids.has(match[1])) missing.push(`${file}: #${match[1]}`);
    }
  }
  assert.deepEqual(missing, []);
});

test("the WhatsApp number is the same in config.js and in the <noscript> link", () => {
  const numbers = new Set([...html.matchAll(/wa\.me\/(\d+)/g)].map((match) => match[1]));
  assert.deepEqual([...numbers], [WHATSAPP_NUMBER]);
});

test("the page loads no code or styles from other sites", () => {
  const external = [...html.matchAll(/<(?:script|link)[^>]+(?:src|href)="(https?:\/\/[^"]+)"/g)].map((match) => match[1]);
  assert.deepEqual(external, []);
});

test("the Content-Security-Policy has no unsafe-inline or unsafe-eval", () => {
  const policy = /Content-Security-Policy" content="([^"]+)"/.exec(html)[1];
  assert.ok(!policy.includes("unsafe-inline"));
  assert.ok(!policy.includes("unsafe-eval"));
  assert.match(policy, /script-src 'self'(;|$)/);
});

test("the page has no inline scripts, inline styles or inline event handlers", () => {
  assert.ok(!/<script(?![^>]*\bsrc=)[^>]*>/.test(html), "inline <script>");
  assert.ok(!/<style/.test(html), "inline <style>");
  assert.ok(!/\sstyle="/.test(html), "style attribute");
  assert.ok(!/\son[a-z]+="/.test(html), "on* attribute");
});

test("every link that opens a new tab has rel=noopener noreferrer", () => {
  const links = [...html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)].map((match) => match[0]);
  assert.ok(links.length > 0);
  for (const link of links) assert.match(link, /rel="noopener noreferrer"/, link);
});

test("JavaScript never builds HTML from strings", () => {
  const bad = [];
  for (const file of listFiles("js").filter((path) => path.endsWith(".js"))) {
    if (/innerHTML|outerHTML|insertAdjacentHTML|document\.write/.test(read(file))) bad.push(file);
  }
  assert.deepEqual(bad, []);
});

test("every file the service worker saves exists", () => {
  const list = /FILES_TO_SAVE = \[([\s\S]*?)\];/.exec(read("sw.js"))[1];
  const files = [...list.matchAll(/"([^"]+)"/g)].map((match) => match[1]).filter((path) => path !== "./");
  const missing = files.filter((path) => !existsSync(join(root, path)));
  assert.deepEqual(missing, []);
});

test("every JavaScript and CSS file of the site is saved by the service worker", () => {
  const worker = read("sw.js");
  const files = [...listFiles("js"), ...listFiles("css")].filter((path) => /\.(js|css)$/.test(path));
  const missing = files.filter((path) => !worker.includes(`"${relative("", path)}"`));
  assert.deepEqual(missing, []);
});

test("every product image exists", async () => {
  const { PRODUCTS } = await import("../js/data/products.js");
  const missing = PRODUCTS.filter((product) => !existsSync(join(root, product.image))).map((product) => product.image);
  assert.deepEqual(missing, []);
});

test("input limits in the HTML match js/config.js", async () => {
  const { LIMITS } = await import("../js/config.js");
  const expected = { "customer-name": LIMITS.name, "customer-phone": LIMITS.phone, address: LIMITS.address, notes: LIMITS.notes, "location-name": LIMITS.locationName };
  for (const [id, limit] of Object.entries(expected)) {
    const tag = new RegExp(`<(?:input|textarea)[^>]*id="${id}"[^>]*>`).exec(html)[0];
    assert.match(tag, new RegExp(`maxlength="${limit}"`), `#${id}`);
  }
});
