import { MAP_PICK_ZOOM, MAP_START, TILE_URL } from "../config.js";
import { byId } from "../lib/dom.js";
import { reverseGeocode } from "../services/geocoding.js";

// Leaflet is a big library, so it is only loaded the first time the map opens.
let leafletPromise = null;
function loadLeaflet() {
  if (window.L) return Promise.resolve(window.L);
  if (!leafletPromise) {
    leafletPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "vendor/leaflet/leaflet.js";
      script.onload = () => resolve(window.L);
      script.onerror = () => {
        leafletPromise = null;
        reject(new Error("Leaflet could not be loaded"));
      };
      document.head.append(script);
    });
  }
  return leafletPromise;
}

// Full-screen map where the customer moves the pin to the delivery point.
//   getPoint()        -> current { lat, lon } or null
//   onConfirm(result) -> called with { lat, lon, address }
export function createMapView({ getPoint, onConfirm, showToast }) {
  const app = byId("app");
  const screen = byId("map-screen");
  const confirmButton = byId("confirm-point");
  const locationButton = byId("my-location");
  const closeButton = byId("close-map");

  let map = null;
  let youMarker = null;
  let opener = null;

  async function open(openerElement) {
    opener = openerElement;
    let L;
    try {
      L = await loadLeaflet();
    } catch {
      showToast("No se pudo cargar el mapa. Escribe tu dirección 😊");
      return;
    }

    screen.hidden = false;
    app.inert = true;
    closeButton.focus();

    if (!map) {
      const point = getPoint();
      const center = point ? [point.lat, point.lon] : [MAP_START.lat, MAP_START.lon];
      map = L.map("map", { zoomControl: false }).setView(center, point ? MAP_PICK_ZOOM : MAP_START.zoom);
      L.control.zoom({ position: "bottomright" }).addTo(map);
      L.tileLayer(TILE_URL, { maxZoom: 19, attribution: "&copy; OpenStreetMap" }).addTo(map);
    } else if (getPoint()) {
      map.setView([getPoint().lat, getPoint().lon], MAP_PICK_ZOOM);
    }
    setTimeout(() => map.invalidateSize(), 100);
  }

  function close() {
    if (screen.hidden) return;
    screen.hidden = true;
    app.inert = false;
    opener?.focus();
  }

  closeButton.addEventListener("click", close);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") close();
  });

  locationButton.addEventListener("click", () => {
    if (!navigator.geolocation) {
      showToast("No te encontramos 😊 Desliza el mapa hasta tu casa");
      return;
    }
    locationButton.textContent = "⏳ Buscando tu ubicación…";
    locationButton.disabled = true;
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const L = window.L;
        const point = [position.coords.latitude, position.coords.longitude];
        if (!youMarker) {
          const icon = L.divIcon({ className: "", html: '<div class="my-location-dot"></div>', iconSize: [30, 30], iconAnchor: [15, 15] });
          youMarker = L.marker(point, { icon }).addTo(map);
        } else {
          youMarker.setLatLng(point);
        }
        map.setView(point, MAP_PICK_ZOOM);
        locationButton.textContent = "📍 Mi ubicación actual";
        locationButton.disabled = false;
      },
      (error) => {
        showToast(
          error.code === 1
            ? "Activa el permiso de ubicación en tu navegador 😊"
            : "No te encontramos 😊 Desliza el mapa hasta tu casa",
        );
        locationButton.textContent = "📍 Mi ubicación actual";
        locationButton.disabled = false;
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
    );
  });

  confirmButton.addEventListener("click", async () => {
    const center = map.getCenter();
    const lat = Number(center.lat.toFixed(6));
    const lon = Number(center.lng.toFixed(6));
    confirmButton.textContent = "⏳ Buscando la dirección…";
    confirmButton.disabled = true;
    const address = await reverseGeocode(lat, lon);
    confirmButton.textContent = "✅ Confirmar este punto";
    confirmButton.disabled = false;
    close();
    onConfirm({ lat, lon, address });
  });

  return { open, close };
}
