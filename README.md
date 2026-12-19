<div align="center">

<img src="img/readme/banner.png" alt="Tradición Gourmet" width="100%">

<br>

<a href="https://fusionxp.github.io/tradiciongourmet/"><img src="https://img.shields.io/badge/Order-Open_the_shop-F2C14E?style=for-the-badge&labelColor=4E2A14"></a>
<a href="https://fusionxp.github.io"><img src="https://img.shields.io/badge/My_portfolio-FusionXp-00F0FF?style=for-the-badge&labelColor=0B0B14"></a>

</div>

---

## About

**Tradición Gourmet** is the ordering page of a real business that sells **banana cakes and cupcakes**. Customers pick products, fill in their details and the order arrives at the business **WhatsApp**, ready to confirm.

It started as my first Android app (Java + Android Studio). This web version exists because iPhone users could not install the app. The page is written in plain HTML, CSS and JavaScript (ES modules), with no build step and no framework. The text customers see is in Spanish; the code and documentation are in English.

> The full story is in my [devlog](https://fusionxp.github.io/devlog/).

<table>
  <tr>
    <td><img src="img/readme/home-mobile.jpg" alt="Home on a phone"></td>
    <td><img src="img/readme/products.jpg" alt="Products"></td>
    <td><img src="img/readme/cart.jpg" alt="Cart"></td>
  </tr>
</table>

## Features

- Cart with `+` / `−` buttons, limit of 20 per product, total always visible.
- The cart and the form are kept if the customer reloads the page, switches apps or presses the back button (the cart has its own address, `#cart`).
- Delivery point on a map (OpenStreetMap + Leaflet), address filled in automatically.
- Optional: remember name and phone, and save favourite locations, only in the customer's browser.
- Order sent as a ready-made WhatsApp message with an order code.
- Seasonal product (Christmas filling) with a countdown, available every year from December 14.
- Christmas theme with snow, from December 1 to January 6.
- Works offline for browsing (service worker), light and dark mode, keyboard friendly.

## Project structure

```
index.html            page structure (no inline scripts or styles)
sw.js                 service worker (offline copy of the site)
manifest.json         install as an app
css/                  tokens, base, components, home, cart, map, christmas, responsive
js/
  config.js           every business setting (WhatsApp number, limits, dates, map)
  app.js              wires everything together
  data/products.js    product catalog
  lib/                pure functions: cart, dates, availability, validation, message, maps
  services/           browser storage and address lookup
  ui/                 pieces that touch the page: counters, cart view, map, snow, router
vendor/leaflet/       Leaflet 1.9.4 (served from this site, not from a CDN)
fonts/                self-hosted fonts (licenses in fonts/LICENSES.txt)
tests/                automated tests (node:test)
```

`js/lib` has no DOM code, so it is tested directly with Node. `js/ui` is the only place that builds elements, and it does it with `h()` and `textContent`, never with HTML strings.

## Common changes

| I want to… | Edit |
|---|---|
| Change a product, price or photo | `js/data/products.js` |
| Change the WhatsApp number | `js/config.js` **and** the link inside `<noscript>` in `index.html` (a test checks both match) |
| Change the order limit or the 1-minute wait | `js/config.js` |
| Change when the Christmas product is available | `availability` of that product in `js/data/products.js` |
| Change colors, radius, fonts | `css/tokens.css` |

After adding or renaming a file of the site, add it to `FILES_TO_SAVE` in `sw.js` and change `CACHE_NAME`. `npm test` fails if a file is missing from that list.

## Security

GitHub Pages cannot send HTTP headers, so the protections that can live in the page are used:

- **Content-Security-Policy** (meta tag): `script-src 'self'`, no inline scripts, no inline styles, no `unsafe-eval`. Leaflet and the fonts are served from this site, so no third-party code runs on the page. Only OpenStreetMap map tiles and address lookups are allowed to leave the site.
- **No HTML injection:** the code never assigns HTML strings. Customer text (name, notes, saved location names) is always inserted as text. ESLint blocks `innerHTML` and similar, and a test checks it.
- **Data from `localStorage` / `sessionStorage` is untrusted:** it is validated before use (known products, quantity limits, valid coordinates, expiry of the saved cart).
- **WhatsApp message:** the customer text is cleaned (one line, no formatting characters, no hidden characters, limited length) so nobody can add a fake "TOTAL" line.
- `rel="noopener noreferrer"` on every link that opens a new tab; `referrer` policy set.

### Known limits (important)

This is a static site with no server, so **everything is checked in the customer's browser, and a technical person can change it**:

- Prices and the total in the WhatsApp message come from the browser. The business must **always check the prices in the message** against the real price list before accepting an order.
- The one-minute wait between orders, the limit of 20 per product and the availability date can be bypassed. They prevent mistakes, not attacks. Someone could also send many WhatsApp messages or block the number; WhatsApp itself is the only protection against that.
- Browser-side validation is not a replacement for a server.
- `frame-ancestors` (anti-clickjacking) cannot be set from a meta tag.

The real fix for these limits is a small backend that holds the prices, validates the order, rate-limits by IP and then sends it to the business. That is the next big step (see Roadmap).

## Privacy

- No account, no server, no database. The order only leaves the browser when the customer taps "Send on WhatsApp".
- Name and phone are saved **only if the customer ticks the box** (unticked by default), in their browser, with a button to delete them. Saved locations can also be deleted.
- When the customer confirms a point on the map, the coordinates are sent to OpenStreetMap (Nominatim) to write the address, and the map tiles are loaded from OpenStreetMap. The map screen says so and the privacy notice explains it.
- Data from the previous version of the site (Spanish storage keys) is migrated once to the new keys.

## Development

```bash
npm install        # only needed for tests and lint
npm test           # unit and consistency tests, no browser needed
npm run lint
```

To see the page, serve the folder with any static server (modules do not work from `file://`):

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Git workflow: work on a branch (`git switch -c fix-cart-total`), small commits with clear messages (`Fix total when the cart has 20 items`), run `npm test` and `npm run lint`, then merge to `main`. GitHub Pages publishes `main`.

## Roadmap

- [ ] Small backend (prices, validation, rate limit, order storage).
- [ ] Automated browser tests in CI.
- [ ] Order history for the business.

---

<div align="center">

Made for **Tradición Gourmet** · Developed by **[Joel Serrano](https://fusionxp.github.io)** · FusionXp

</div>
