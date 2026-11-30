import { formatDay, loadNetwork, renderFooter, renderHeader } from "../core.js";

document.getElementById("header").innerHTML = renderHeader("methods");

try {
  const network = await loadNetwork();
  document.getElementById("footer").innerHTML = renderFooter(network);

  const measures = [
    { code: "TempAir", name: "Air temperature", unit: "°C" },
    { code: "Tw", name: "Water temperature", unit: "°C" },
    { code: "O2", name: "Oxygen concentration", unit: "mg/l" },
    { code: "OT", name: "Oxygen saturation", unit: "%" },
    { code: "pH", name: "pH-Value", unit: "—" },
  ];

  document.getElementById("content").innerHTML = `
    <nav class="crumb" aria-label="Breadcrumb"><a href="index.html">Home</a> / How we read this</nav>
    <h1 class="page-title">How we read this</h1>
    <p class="lede" style="max-width:40rem">
      MazuWater is a reading of the public Hamburg water-quality archive. It is not a live feed, and the coloured
      bands are a guide, not an official grade.
    </p>

    <h2>What we measure</h2>
    <p>
      The archive is water measurement data — for example oxygen level and chlorophyll — plus air temperature at some
      stations. The short names in the files are:
    </p>
    <div class="measure-list">
      ${measures
        .map(
          (m) => `<div><dt class="font-medium">${m.name} <span class="muted">(${m.code})</span></dt><dd class="muted">${m.unit}</dd></div>`,
        )
        .join("")}
    </div>
    <p class="muted">
      The same stations also report conductivity, turbidity, chlorophyll, UV absorption, and an alarm index where those
      columns are filled in.
    </p>

    <h2>Where the numbers come from</h2>
    <p>
      The stations belong to the Hamburger Wassergütemessnetz, run by the Institut für Hygiene und Umwelt. The files
      cover ${formatDay(network.archiveStart)} to ${formatDay(network.archiveEnd)}. The city publishes values through
      <a href="https://serviceportal.hamburg.de/HamburgGateway/Service/Entry/WGMN" target="_blank" rel="noreferrer">HamburgService</a>
      and describes the network on
      <a href="https://www.hamburg.de/politik-und-verwaltung/behoerden/bukea/hu/umweltuntersuchungen/wasseruntersuchungen/wgmn-startseite-160582" target="_blank" rel="noreferrer">hamburg.de</a>.
    </p>

    <h2>How we colour a day</h2>
    <p>
      A station day is graded from oxygen concentration, oxygen saturation, and pH when those values exist. The worst
      of the available checks sets the band.
    </p>
    <div class="measure-list">
      <div><span>Oxygen</span><span class="muted">Good ≥ 6 · Watch 4–6 · Poor &lt; 4 mg/l</span></div>
      <div><span>Saturation</span><span class="muted">Good 70–120% · Watch 50–70 or 120–140 · else Poor</span></div>
      <div><span>pH</span><span class="muted">Good 6.5–8.5 · Watch 6–6.5 or 8.5–9 · else Poor</span></div>
    </div>
    <p class="muted">
      A station is marked quiet if it has not reported in the last two weeks of the archive. Export files have no
      sensor coordinates, so map pins sit on the named sites.
    </p>
  `;
} catch (err) {
  document.getElementById("footer").innerHTML = renderFooter();
  document.getElementById("content").innerHTML = `<p class="error">${err.message}</p>`;
}
