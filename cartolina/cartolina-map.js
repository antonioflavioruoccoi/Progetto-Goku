/* Cartolina dal passato: cartina color carta (MapLibre + OpenFreeMap), pin e linee di posta aerea. */
(() => {
// cartina color carta nei colori del logo BisQuiz (crema, miele, cioccolato)
const C = { land: "#fff8e8", water: "#ecd6a4", ice: "#ffffff", line: "#c9ab8a", gold: "#f2c04a", ink: "#603030", muted: "#7a5a4a", bg: "#fbefd4" };
const NAME = ["coalesce", ["get", "name:it"], ["get", "name_int"], ["get", "name"]];
const FONT = ["Noto Sans Regular"], BOLD = ["Noto Sans Bold"];

// detail: true sul maxischermo (strade e palazzi per lo zoom out), false sul telefono (solo nomi, come un atlante)
function style(detail) {
  const layers = [
    { id: "land", type: "background", paint: { "background-color": C.land } },
    { id: "ice", type: "fill", source: "t", "source-layer": "landcover", filter: ["==", ["get", "class"], "ice"], paint: { "fill-color": C.ice, "fill-opacity": 0.7 } },
    { id: "water", type: "fill", source: "t", "source-layer": "water", paint: { "fill-color": C.water } },
    { id: "river", type: "line", source: "t", "source-layer": "waterway", minzoom: 7, paint: { "line-color": C.water, "line-width": ["interpolate", ["linear"], ["zoom"], 7, 0.6, 14, 3] } },
    { id: "states", type: "line", source: "t", "source-layer": "boundary", minzoom: 4, filter: ["all", ["==", ["get", "admin_level"], 4], ["!=", ["get", "maritime"], 1]],
      paint: { "line-color": C.line, "line-width": 0.6, "line-dasharray": [3, 2] } },
    { id: "borders", type: "line", source: "t", "source-layer": "boundary", filter: ["all", ["==", ["get", "admin_level"], 2], ["!=", ["get", "maritime"], 1]],
      paint: { "line-color": C.muted, "line-opacity": 0.45, "line-width": ["interpolate", ["linear"], ["zoom"], 1, 0.5, 6, 1.3] } },
  ];
  if (detail) layers.push(
    { id: "urban", type: "fill", source: "t", "source-layer": "landuse", minzoom: 8, filter: ["in", ["get", "class"], ["literal", ["residential", "commercial", "industrial"]]], paint: { "fill-color": "#f6e6c4" } },
    { id: "roads", type: "line", source: "t", "source-layer": "transportation", minzoom: 6,
      filter: ["in", ["get", "class"], ["literal", ["motorway", "trunk", "primary", "secondary", "tertiary", "minor", "rail"]]],
      paint: { // strade grandi color miele, come sulle vecchie carte stradali
        "line-color": ["match", ["get", "class"], ["motorway", "trunk", "primary"], C.gold, "secondary", "#d9b866", "#d9c3a0"],
        "line-opacity": ["match", ["get", "class"], ["motorway", "trunk", "primary"], 0.75, "secondary", 0.5, 0.6],
        "line-width": ["interpolate", ["exponential", 1.6], ["zoom"], 6, 0.4, 14, 3] } },
    { id: "buildings", type: "fill", source: "t", "source-layer": "building", minzoom: 13, paint: { "fill-color": "#ecdcb8", "fill-outline-color": "#d9c3a0" } },
  );
  const label = (id, filter, minzoom, maxzoom, size, color, extra = {}) => ({
    id, type: "symbol", source: "t", "source-layer": "place", minzoom, maxzoom, filter,
    layout: { "text-field": NAME, "text-font": extra.font || FONT, "text-size": size, "text-max-width": 8, "symbol-sort-key": ["get", "rank"], ...extra.layout },
    paint: { "text-color": color, "text-halo-color": C.bg, "text-halo-width": 1.4, "text-halo-blur": 0.5 },
  });
  layers.push(
    { id: "sea", type: "symbol", source: "t", "source-layer": "water_name", maxzoom: 6, filter: ["in", ["get", "class"], ["literal", ["ocean", "sea"]]],
      layout: { "text-field": NAME, "text-font": ["Noto Sans Italic"], "text-size": 11, "text-letter-spacing": 0.25, "text-max-width": 6 }, paint: { "text-color": C.muted } },
    label("country", ["==", ["get", "class"], "country"], 1.5, 7, ["interpolate", ["linear"], ["zoom"], 2, 9, 6, 14], C.muted,
      { font: BOLD, layout: { "text-transform": "uppercase", "text-letter-spacing": 0.14 } }),
    label("city", ["==", ["get", "class"], "city"], 3.5, 24, ["interpolate", ["linear"], ["zoom"], 4, 11, 10, 17], C.ink),
    label("town", ["==", ["get", "class"], "town"], 7, 24, ["interpolate", ["linear"], ["zoom"], 7, 10, 12, 14], C.muted),
    label("village", ["in", ["get", "class"], ["literal", ["village", "suburb"]]], 10, 24, 11, C.muted),
  );
  return {
    version: 8,
    projection: { type: "globe" },
    sky: { "sky-color": "#fbefd4", "horizon-color": "#fff8e8", "fog-color": "#fbefd4", "sky-horizon-blend": 0.6, "horizon-fog-blend": 0.8, "fog-ground-blend": 0.9, "atmosphere-blend": ["interpolate", ["linear"], ["zoom"], 0, 1, 6, 0.4, 9, 0] },
    glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
    sources: { t: { type: "vector", url: "https://tiles.openfreemap.org/planet", attribution: '<a href="https://openfreemap.org">OpenFreeMap</a> © <a href="https://www.openmaptiles.org/">OpenMapTiles</a> Dati © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' } },
    layers,
  };
}

function make(container, { detail = false, interactive = false, center = [12, 30], zoom = 1.6 } = {}) {
  const map = new maplibregl.Map({ container, style: style(detail), center, zoom, interactive, attributionControl: { compact: true }, maxZoom: 15, renderWorldCopies: false });
  if (interactive) { map.dragRotate.disable(); map.touchZoomRotate.disableRotation(); map.keyboard.disableRotation(); }
  map.on("load", () => {
    map.addSource("mail", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
    map.addLayer({ id: "mail", type: "line", source: "mail", layout: { "line-cap": "round" },
      paint: { "line-color": ["get", "color"], "line-width": 2.4, "line-dasharray": [2, 2.2] } });
  });
  return map;
}

// Pin: l'elemento esterno lo muove MapLibre, l'animazione sta sull'interno
function pin(cls, color, text = "") {
  const root = document.createElement("div");
  root.className = `pin ${cls}`;
  root.style.setProperty("--c", color);
  root.innerHTML = `<i class="pin-shadow"></i><span class="pin-body"><svg viewBox="0 0 32 42" aria-hidden="true"><path d="M16 41C16 41 30 25.6 30 15.5A14 14 0 0 0 2 15.5C2 25.6 16 41 16 41Z"/></svg><b>${text}</b></span>`;
  return root;
}

// Punti lungo l'arco di cerchio massimo (la strada più corta sul globo), longitudine senza salti a ±180
function arc(a, b, n = 64) {
  const r = Math.PI / 180, v = p => [Math.cos(p.lat * r) * Math.cos(p.lon * r), Math.cos(p.lat * r) * Math.sin(p.lon * r), Math.sin(p.lat * r)];
  const A = v(a), B = v(b), d = Math.acos(Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2]));
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = Math.sin(d) || 1, k1 = d ? Math.sin((1 - t) * d) / s : 1 - t, k2 = d ? Math.sin(t * d) / s : t;
    const x = k1 * A[0] + k2 * B[0], y = k1 * A[1] + k2 * B[1], z = k1 * A[2] + k2 * B[2];
    let lon = Math.atan2(y, x) / r;
    const prev = out.at(-1);
    if (prev) while (lon - prev[0] > 180) lon -= 360;
    if (prev) while (prev[0] - lon > 180) lon += 360;
    out.push([lon, Math.atan2(z, Math.hypot(x, y)) / r]);
  }
  return out;
}

// Disegna le linee tratteggiate crescendo da ogni pin verso il punto giusto
function drawLines(map, lines, ms = 700) {
  const src = map.getSource("mail");
  if (!src) return;
  const t0 = performance.now();
  const frame = now => {
    const k = Math.min(1, (now - t0) / ms), e = 1 - (1 - k) ** 3;
    src.setData({ type: "FeatureCollection", features: lines.map(l => {
      const pts = l.pts.slice(0, Math.max(2, Math.ceil(l.pts.length * (l.grow ? e : 1))));
      return { type: "Feature", properties: { color: l.color }, geometry: { type: "LineString", coordinates: pts } };
    }) });
    if (k < 1) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

function bounds(points) {
  const b = new maplibregl.LngLatBounds();
  points.forEach(p => b.extend([p.lon, p.lat]));
  return b;
}

window.CMAP = { make, pin, arc, drawLines, bounds, COLORS: C };
})();
