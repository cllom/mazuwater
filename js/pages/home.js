import {
  bandClass,
  bandLabel,
  cardLine,
  formatDay,
  formatValue,
  homeSummary,
  loadNetwork,
  renderFooter,
  renderHeader,
  sortSnapshots,
} from "../core.js";
import { mountStationMap } from "../maps.js";

const header = document.getElementById("header");
const footer = document.getElementById("footer");
header.innerHTML = renderHeader("live");

try {
  const network = await loadNetwork();
  footer.innerHTML = renderFooter(network);

  const snaps = sortSnapshots(network.stations, network.archiveEnd);
  const bySlug = new Map(snaps.map((s) => [s.station.slug, s]));
  const paramCount = new Set(network.stations.flatMap((s) => s.parameters)).size;
  const reporting = snaps.filter((s) => !s.quiet).length;

  document.getElementById("hero-stats").innerHTML = `
    <div><dt>Stations</dt><dd>${network.stations.length}</dd></div>
    <div><dt>Rivers</dt><dd>${network.rivers.length}</dd></div>
    <div><dt>Focus</dt><dd style="font-size:1.125rem">Software</dd></div>
  `;

  document.getElementById("live-eyebrow").textContent =
    `Phase 1 live · Latest reading ${formatDay(network.archiveEnd)}`;
  document.getElementById("live-summary").textContent = homeSummary(network);
  document.getElementById("live-stats").innerHTML = `
    <div><dt>Reporting</dt><dd>${reporting}</dd></div>
    <div><dt>Parameters</dt><dd>${paramCount}</dd></div>
    <div><dt>Days</dt><dd>${network.dayCount}</dd></div>
  `;

  document.getElementById("river-chips").innerHTML = network.rivers
    .map((river) => {
      const count = network.stations.filter((s) => s.river === river.slug).length;
      return `<a class="btn btn-outline" href="river.html?r=${river.slug}">${river.name} ${count}</a>`;
    })
    .join("");

  document.getElementById("station-grid").innerHTML = snaps
    .map((snap) => {
      const { station, latest, status, quiet } = snap;
      const note = quiet
        ? `Quiet — last ${latest ? formatDay(latest.date) : "n/a"}`
        : status.band === "good"
          ? ""
          : status.drivers.length
            ? `${bandLabel(status.band)} because ${status.drivers.join(", ")}.`
            : "";
      return `<a class="station-card" href="station.html?s=${station.slug}">
        <div style="display:flex;justify-content:space-between;gap:.5rem;align-items:center">
          <h3 style="margin:0">${station.name}</h3>
          <span class="pill ${bandClass(status.band)}">${bandLabel(status.band)}</span>
        </div>
        <p class="station-card__meta">${station.river === "elbe" ? "Elbe" : "Alster"}${
          latest ? ` · ${formatDay(latest.date)}` : ""
        }</p>
        <p class="station-card__vals">${latest ? cardLine(latest) : "No readings"}</p>
        ${note ? `<p class="station-card__note">${note}</p>` : ""}
      </a>`;
    })
    .join("");

  mountStationMap(document.getElementById("home-map"), network.stations, bySlug);
} catch (err) {
  footer.innerHTML = renderFooter();
  document.getElementById("live-summary").innerHTML =
    `<span class="error">Could not load live archive (${err.message}).</span>`;
}
