import { loadNetwork, renderFooter, renderHeader } from "../core.js";
import {
  CLEANUP_TARGETS,
  DEPLOY_BASES,
  bearingDegrees,
  densifyPath,
  distanceKm,
  estimateMinutes,
  orderTargets,
  pathLengthKm,
  planPath,
} from "../missions.js";

document.getElementById("header").innerHTML = renderHeader("missions");

let river = "elbe";
let baseId = DEPLOY_BASES.find((b) => b.river === river || b.river === "both")?.id ?? DEPLOY_BASES[0].id;
let selectedIds = CLEANUP_TARGETS.filter((t) => t.river === river && t.priority !== "low").map((t) => t.id);
let playing = false;
let runId = 0;
let status = "Ready to run ship cleanup along the fairway";
let mapApi = null;

function base() {
  return DEPLOY_BASES.find((b) => b.id === baseId) ?? DEPLOY_BASES[0];
}

function riverTargets() {
  return CLEANUP_TARGETS.filter((t) => t.river === river);
}

function ordered() {
  return orderTargets(
    base(),
    riverTargets().filter((t) => selectedIds.includes(t.id)),
  );
}

function path() {
  return planPath(base(), ordered());
}

function renderAside() {
  const km = pathLengthKm(path());
  const mins = estimateMinutes(km);
  const bases = DEPLOY_BASES.filter((b) => b.river === river || b.river === "both");
  document.getElementById("aside").innerHTML = `
    <div>
      <p class="section-label">River</p>
      <div class="cta-row" style="margin-top:.5rem">
        ${["elbe", "alster"]
          .map(
            (r) =>
              `<button type="button" class="chip ${river === r ? "is-on" : ""}" data-river="${r}">${r}</button>`,
          )
          .join("")}
      </div>
    </div>
    <div>
      <p class="section-label">Deploy station</p>
      <div class="choice-list" style="margin-top:.5rem">
        ${bases
          .map(
            (b) =>
              `<button type="button" class="choice ${baseId === b.id ? "is-on" : ""}" data-base="${b.id}"><strong>${b.name}</strong><span>${b.blurb}</span></button>`,
          )
          .join("")}
      </div>
    </div>
    <div>
      <p class="section-label">Cleanup targets</p>
      <ul class="target-list">
        ${riverTargets()
          .map(
            (t) => `<li><label>
              <input type="checkbox" data-target="${t.id}" ${selectedIds.includes(t.id) ? "checked" : ""} />
              <span><strong>${t.name}</strong> <span class="pill ${t.priority === "high" ? "pill-poor" : t.priority === "medium" ? "pill-watch" : "pill-live"}">${t.priority}</span>
              <span style="display:block;margin-top:.25rem;color:var(--muted);font-size:.875rem">${t.reason}</span></span>
            </label></li>`,
          )
          .join("")}
      </ul>
    </div>
    <div class="mission-panel">
      <p class="section-label">Mission summary</p>
      <dl class="stats" style="border:0;padding:0;margin-top:.75rem">
        <div><dt>Targets</dt><dd>${ordered().length}</dd></div>
        <div><dt>Path</dt><dd>${km.toFixed(1)} km</dd></div>
        <div class="col-span-2"><dt>Est. @ 6 km/h</dt><dd>~${mins} min</dd></div>
      </dl>
      <div class="cta-row" style="margin-top:1rem">
        <button type="button" class="btn btn-river" data-run ${ordered().length === 0 || playing ? "disabled" : ""}>Run cleanup</button>
        <button type="button" class="btn btn-outline" data-stop ${!playing ? "disabled" : ""}>Stop</button>
      </div>
      <p class="muted" style="margin-top:.75rem;font-size:.875rem" aria-live="polite">${status}</p>
    </div>
  `;
}

function renderLegs() {
  const ord = ordered();
  const b = base();
  document.getElementById("legs").innerHTML = `
    <p class="section-label">Leg order</p>
    ${
      ord.length === 0
        ? `<p class="muted" style="margin-top:.5rem;font-size:.875rem">Select at least one cleanup target.</p>`
        : `<ol>
            <li><span class="mono">D</span><span>Deploy from <strong>${b.name}</strong></span></li>
            ${ord
              .map(
                (t, i) =>
                  `<li><span class="mono">${i + 1}</span><span>Clean <strong>${t.name}</strong> — ${t.reason}</span></li>`,
              )
              .join("")}
            <li><span class="mono">D</span><span>Return to deploy station</span></li>
          </ol>
          <p class="muted" style="margin-top:1rem;font-size:.75rem">Phase 3 ship planner: craft stays on the fairway centerline. Concept routing only.</p>`
    }
  `;
}

function shipIcon(heading, cleaning) {
  const fill = cleaning ? "#1f6b45" : "#0f4c5c";
  return L.divIcon({
    className: "mazu-map-pin",
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    html: `<div style="width:28px;height:28px;display:flex;align-items:center;justify-content:center;transform:rotate(${heading}deg);filter:drop-shadow(0 1px 2px rgba(0,0,0,.35))">
      <svg width="18" height="22" viewBox="0 0 18 22"><path d="M9 1 L17 20 L9 15 L1 20 Z" fill="${fill}" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>
    </div>`,
  });
}

function targetIcon(priority, index, cleaned) {
  const fill = cleaned
    ? "#1f6b45"
    : priority === "high"
      ? "#8e2d2d"
      : priority === "medium"
        ? "#8a4e09"
        : "#1f6b45";
  return L.divIcon({
    className: "mazu-map-pin",
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    html: `<span style="display:flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:999px;background:${fill};color:#fff;border:3px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.35);font:700 11px sans-serif">${cleaned ? "✓" : index}</span>`,
  });
}

function mountMap() {
  const host = document.getElementById("mission-map");
  if (mapApi) {
    mapApi.cancel();
    mapApi = null;
  }
  host.replaceChildren();
  delete host._leaflet_id;

  const b = base();
  const targets = ordered();
  const route = path();
  const map = L.map(host, { scrollWheelZoom: false });
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map);

  const layers = [];
  const targetMarkers = new Map();
  const cleaned = new Set();

  layers.push(
    L.marker([b.lat, b.lon], {
      icon: L.divIcon({
        className: "mazu-map-pin",
        iconSize: [30, 30],
        iconAnchor: [15, 15],
        html: `<span style="display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:8px;background:#1d6d86;color:#fff;border:3px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.35);font:700 11px sans-serif">D</span>`,
      }),
    })
      .addTo(map)
      .bindPopup(`<strong>${b.name}</strong>`),
  );

  targets.forEach((t, i) => {
    const marker = L.marker([t.lat, t.lon], { icon: targetIcon(t.priority, i + 1, false) })
      .addTo(map)
      .bindPopup(`<strong>${i + 1}. ${t.name}</strong><br/>${t.reason}`);
    targetMarkers.set(t.id, marker);
    layers.push(marker);
  });

  if (route.length > 1) {
    const poly = L.polyline(
      route.map((p) => [p.lat, p.lon]),
      { color: "#1d6d86", weight: 5, opacity: 0.75, dashArray: "2 10" },
    ).addTo(map);
    layers.push(poly);
    map.fitBounds(poly.getBounds(), { padding: [48, 48], maxZoom: 13 });
  } else {
    map.setView([b.lat, b.lon], 12);
  }

  const trail = L.polyline([], { color: "#1f6b45", weight: 5, opacity: 0.9 }).addTo(map);
  layers.push(trail);
  const samples = densifyPath(route, 0.03);
  const start = samples[0] ?? { lat: b.lat, lon: b.lon };
  const ship = L.marker([start.lat, start.lon], {
    icon: shipIcon(samples.length > 1 ? bearingDegrees(samples[0], samples[1]) : 0, false),
    zIndexOffset: 800,
  }).addTo(map);
  layers.push(ship);

  let frame = 0;
  let index = 0;
  let cancelled = false;
  let lastTs = 0;
  let finished = false;
  const playingRef = { current: playing };

  function tick(ts) {
    if (cancelled || finished) return;
    if (!playingRef.current || samples.length < 2) {
      frame = requestAnimationFrame(tick);
      return;
    }
    if (!lastTs) lastTs = ts;
    if (ts - lastTs < 70) {
      frame = requestAnimationFrame(tick);
      return;
    }
    lastTs = ts;
    if (index >= samples.length - 1) {
      finished = true;
      status = "Mission complete — ship returned to deploy";
      playing = false;
      ship.setIcon(shipIcon(0, false));
      renderAside();
      return;
    }
    const from = samples[index];
    const to = samples[index + 1];
    let cleaning = false;
    let label = "";
    targets.forEach((t, i) => {
      if (cleaned.has(t.id)) return;
      if (distanceKm(to, t) < 0.12) {
        cleaned.add(t.id);
        cleaning = true;
        label = `Cleaning ${t.name}`;
        targetMarkers.get(t.id)?.setIcon(targetIcon(t.priority, i + 1, true));
      }
    });
    ship.setLatLng([to.lat, to.lon]);
    ship.setIcon(shipIcon(bearingDegrees(from, to), cleaning));
    trail.addLatLng([to.lat, to.lon]);
    status = cleaning ? label : `Ship underway · ${cleaned.size}/${targets.length} sites cleaned`;
    const live = document.querySelector("[aria-live='polite']");
    if (live) live.textContent = status;
    index += 1;
    frame = requestAnimationFrame(tick);
  }

  frame = requestAnimationFrame(tick);
  requestAnimationFrame(() => map.invalidateSize());

  mapApi = {
    setPlaying(v) {
      playingRef.current = v;
    },
    cancel() {
      cancelled = true;
      cancelAnimationFrame(frame);
      layers.forEach((l) => l.remove());
      map.remove();
    },
  };
}

function refresh(resetMap = true) {
  renderAside();
  renderLegs();
  if (resetMap) mountMap();
}

document.getElementById("aside").addEventListener("click", (event) => {
  const t = event.target.closest("[data-river],[data-base],[data-run],[data-stop]");
  if (!t) return;
  if (t.dataset.river) {
    river = t.dataset.river;
    playing = false;
    selectedIds = CLEANUP_TARGETS.filter((x) => x.river === river && x.priority !== "low").map((x) => x.id);
    baseId = DEPLOY_BASES.find((b) => b.river === river || b.river === "both")?.id ?? baseId;
    status = "Ready to run ship cleanup along the fairway";
    runId += 1;
    refresh(true);
  } else if (t.dataset.base) {
    playing = false;
    baseId = t.dataset.base;
    status = "Ready to run ship cleanup along the fairway";
    runId += 1;
    refresh(true);
  } else if (t.dataset.run != null) {
    if (ordered().length === 0) return;
    runId += 1;
    playing = true;
    status = "Ship departing deploy dock…";
    refresh(true);
    mapApi?.setPlaying(true);
  } else if (t.dataset.stop != null) {
    playing = false;
    status = "Stopped — press Run to replay";
    runId += 1;
    refresh(true);
  }
});

document.getElementById("aside").addEventListener("change", (event) => {
  const t = event.target;
  if (!(t instanceof HTMLInputElement) || !t.dataset.target) return;
  playing = false;
  const id = t.dataset.target;
  selectedIds = t.checked ? [...selectedIds, id] : selectedIds.filter((x) => x !== id);
  status = "Ready to run ship cleanup along the fairway";
  runId += 1;
  refresh(true);
});

try {
  const network = await loadNetwork();
  document.getElementById("footer").innerHTML = renderFooter(network);
} catch {
  document.getElementById("footer").innerHTML = renderFooter();
}

refresh(true);
