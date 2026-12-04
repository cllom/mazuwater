import {
  bandClass,
  bandLabel,
  cardLine,
  formatDay,
  loadNetwork,
  qs,
  renderFooter,
  renderHeader,
  snapshot,
  stationSentence,
} from "../core.js";
import { mountReadingChart } from "../chart.js";
import { mountStationMap } from "../maps.js";
import { bindSensorStrip, renderSensorStrip, sensorsFromReadings } from "../sensors.js";

const slug = qs("s");
document.getElementById("header").innerHTML = renderHeader("live");

try {
  const network = await loadNetwork();
  document.getElementById("footer").innerHTML = renderFooter(network);
  const station = network.stations.find((s) => s.slug === slug);
  if (!station) throw new Error("Unknown station.");

  document.title = `${station.name} — MazuWater`;
  const snap = snapshot(station, network.archiveEnd);
  const params = network.parameters.filter((p) => station.parameters.includes(p.key));
  const river = network.rivers.find((r) => r.slug === station.river);
  const previous =
    station.readings.length > 1 ? station.readings[station.readings.length - 2] : undefined;
  const sensors = sensorsFromReadings(snap.latest, previous);

  document.getElementById("content").innerHTML = `
    <nav class="crumb" aria-label="Breadcrumb">
      <a href="index.html">Home</a> /
      <a href="river.html?r=${station.river}">${river?.name ?? station.river}</a> /
      ${station.name}
    </nav>
    <div style="display:flex;flex-wrap:wrap;gap:.75rem;align-items:center;margin-top:1rem">
      <h1 class="page-title" style="margin:0">${station.name}</h1>
      <span class="pill ${bandClass(snap.status.band)}">${bandLabel(snap.status.band)}</span>
    </div>
    <p class="lede">${stationSentence(station, network.archiveEnd)}</p>
    <p class="muted" style="margin-top:.75rem">
      ${snap.latest ? cardLine(snap.latest) + ` · ${formatDay(snap.latest.date)}` : "No readings"}
      · ${station.lat.toFixed(3)}° N, ${station.lon.toFixed(3)}° E
    </p>
    ${station.note ? `<p class="muted">${station.note}</p>` : ""}
    ${renderSensorStrip(sensors)}
    <div class="map-shell" style="margin-top:1.5rem">
      <div id="station-map" class="map-host" style="height:280px"></div>
    </div>
    <section class="chart-card">
      <h2 style="margin:0 0 1rem;font-family:var(--font-display);font-size:1.35rem;font-weight:800">Readings</h2>
      <div id="chart-host"></div>
    </section>
  `;

  bindSensorStrip(document.getElementById("content"));

  mountStationMap(
    document.getElementById("station-map"),
    [station],
    new Map([[station.slug, snap]]),
    station.slug,
  );

  mountReadingChart({
    host: document.getElementById("chart-host"),
    readings: station.readings,
    parameters: params,
    archiveStart: network.archiveStart,
    archiveEnd: network.archiveEnd,
    defaultEnd: snap.latest?.date ?? network.archiveEnd,
  });
} catch (err) {
  document.getElementById("footer").innerHTML = renderFooter();
  document.getElementById("content").innerHTML = `<p class="error">${err.message}</p>`;
}
