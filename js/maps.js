/** Leaflet helpers (expects global L). */

export function pinIcon(label, fill) {
  return L.divIcon({
    className: "mazu-map-pin",
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    html: `<span style="display:flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:999px;background:${fill};color:#fff;border:3px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.35);font:700 11px sans-serif">${label}</span>`,
  });
}

export function bandFill(band) {
  if (band === "good") return "#1f6b45";
  if (band === "watch") return "#8a4e09";
  if (band === "poor") return "#8e2d2d";
  return "#666666";
}

export function mountStationMap(host, stations, snapshotsBySlug, activeSlug) {
  if (!host || !window.L) return null;
  host.replaceChildren();
  delete host._leaflet_id;

  const map = L.map(host, { scrollWheelZoom: false, attributionControl: true });
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map);

  const layers = [];
  stations.forEach((station) => {
    const snap = snapshotsBySlug.get(station.slug);
    const fill = bandFill(snap?.status.band ?? "unknown");
    const marker = L.marker([station.lat, station.lon], {
      icon: pinIcon(station.name.slice(0, 1), fill),
      opacity: activeSlug && station.slug !== activeSlug ? 0.55 : 1,
    })
      .addTo(map)
      .bindPopup(
        `<strong>${station.name}</strong><br/>${station.river}<br/><a href="station.html?s=${station.slug}">Open station</a>`,
      );
    marker.on("click", () => {
      location.href = `station.html?s=${station.slug}`;
    });
    layers.push(marker);
  });

  if (stations.length === 1) {
    map.setView([stations[0].lat, stations[0].lon], 13);
  } else if (stations.length > 1) {
    map.fitBounds(
      L.latLngBounds(stations.map((s) => [s.lat, s.lon])),
      { padding: [40, 40], maxZoom: 12 },
    );
  } else {
    map.setView([53.55, 9.99], 11);
  }

  requestAnimationFrame(() => map.invalidateSize());
  return map;
}
