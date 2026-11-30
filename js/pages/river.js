import {
  bandClass,
  bandLabel,
  cardLine,
  formatDay,
  formatValue,
  loadNetwork,
  qs,
  renderFooter,
  renderHeader,
  sortSnapshots,
} from "../core.js";
import { mountStationMap } from "../maps.js";

const slug = qs("r") === "alster" ? "alster" : "elbe";
document.getElementById("header").innerHTML = renderHeader(slug);
document.title = `${slug === "elbe" ? "Elbe" : "Alster"} — MazuWater`;

try {
  const network = await loadNetwork();
  document.getElementById("footer").innerHTML = renderFooter(network);
  const river = network.rivers.find((r) => r.slug === slug);
  const stations = network.stations.filter((s) => s.river === slug);
  const snaps = sortSnapshots(stations, network.archiveEnd);
  const bySlug = new Map(snaps.map((s) => [s.station.slug, s]));

  let low;
  for (const snap of snaps) {
    const o2 = snap.latest?.o2;
    if (o2 == null) continue;
    if (!low || o2 < low.o2) low = { name: snap.station.name, o2 };
  }

  document.getElementById("content").innerHTML = `
    <nav class="crumb" aria-label="Breadcrumb"><a href="index.html">Home</a> / ${river?.name ?? slug}</nav>
    <h1 class="page-title">${river?.name ?? slug}</h1>
    <p class="lede">${river?.blurb ?? ""} ${
      low
        ? `Lowest oxygen in this view is ${low.name} at ${formatValue("o2", low.o2)} mg/l.`
        : ""
    }</p>
    <div class="map-shell" style="margin-top:1.5rem">
      <div id="river-map" class="map-host"></div>
      <p class="map-note">Stations on the ${river?.name ?? slug}.</p>
    </div>
    <div class="station-grid" id="station-grid"></div>
  `;

  document.getElementById("station-grid").innerHTML = snaps
    .map((snap) => {
      const { station, latest, status } = snap;
      return `<a class="station-card" href="station.html?s=${station.slug}">
        <div style="display:flex;justify-content:space-between;gap:.5rem;align-items:center">
          <h3 style="margin:0">${station.name}</h3>
          <span class="pill ${bandClass(status.band)}">${bandLabel(status.band)}</span>
        </div>
        <p class="station-card__meta">${latest ? formatDay(latest.date) : "No reading"}</p>
        <p class="station-card__vals">${latest ? cardLine(latest) : "—"}</p>
      </a>`;
    })
    .join("");

  mountStationMap(document.getElementById("river-map"), stations, bySlug);
} catch (err) {
  document.getElementById("footer").innerHTML = renderFooter();
  document.getElementById("content").innerHTML = `<p class="error">${err.message}</p>`;
}
