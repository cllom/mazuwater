/** Shared helpers for the static MazuWater site. */

export const QUIET_AFTER_DAYS = 14;

const DIGITS = {
  o2: 1,
  ot: 0,
  ph: 2,
  tw: 1,
  lf: 0,
  tb: 0,
  cges: 1,
  ut: 1,
  ai: 0,
  tempAir: 1,
};

const RANK = { unknown: -1, good: 0, watch: 1, poor: 2 };

export function formatValue(key, value) {
  return value.toLocaleString("en-GB", {
    minimumFractionDigits: DIGITS[key] ?? 1,
    maximumFractionDigits: DIGITS[key] ?? 1,
  });
}

export function formatDay(iso) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function addDays(iso, days) {
  const time = Date.parse(`${iso}T00:00:00Z`) + days * 86_400_000;
  return new Date(time).toISOString().slice(0, 10);
}

export function daysBetween(start, end) {
  return Math.round(
    (Date.parse(`${end}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / 86_400_000,
  );
}

export function eachDay(start, end) {
  const days = [];
  if (start > end) return days;
  for (let date = start; date <= end; date = addDays(date, 1)) days.push(date);
  return days;
}

export function cardLine(reading) {
  const parts = [];
  if (reading.o2 != null) parts.push(`Oxygen ${formatValue("o2", reading.o2)} mg/l`);
  if (reading.ph != null) parts.push(`pH ${formatValue("ph", reading.ph)}`);
  if (reading.tw != null) parts.push(`${formatValue("tw", reading.tw)} °C`);
  return parts.join(" · ");
}

function bandOxygen(value) {
  if (value >= 6) return "good";
  if (value >= 4) return "watch";
  return "poor";
}

function bandSaturation(value) {
  if (value >= 70 && value <= 120) return "good";
  if ((value >= 50 && value < 70) || (value > 120 && value <= 140)) return "watch";
  return "poor";
}

function bandPh(value) {
  if (value >= 6.5 && value <= 8.5) return "good";
  if ((value >= 6 && value < 6.5) || (value > 8.5 && value <= 9)) return "watch";
  return "poor";
}

export function statusForReading(reading) {
  const parts = [];
  if (reading.o2 != null) {
    parts.push({
      band: bandOxygen(reading.o2),
      name: "oxygen",
      label: `oxygen ${formatValue("o2", reading.o2)} mg/l`,
    });
  }
  if (reading.ot != null) {
    parts.push({
      band: bandSaturation(reading.ot),
      name: "saturation",
      label: `saturation ${formatValue("ot", reading.ot)}%`,
    });
  }
  if (reading.ph != null) {
    parts.push({
      band: bandPh(reading.ph),
      name: "pH",
      label: `pH ${formatValue("ph", reading.ph)}`,
    });
  }
  if (parts.length === 0) return { band: "unknown", drivers: [], checked: [] };
  const worst = parts.reduce((best, part) => (RANK[part.band] > RANK[best.band] ? part : best));
  return {
    band: worst.band,
    drivers: parts.filter((p) => p.band === worst.band).map((p) => p.label),
    checked: parts.map((p) => p.name),
  };
}

export function bandLabel(band) {
  if (band === "good") return "Good";
  if (band === "watch") return "Watch";
  if (band === "poor") return "Poor";
  return "No reading";
}

export function isQuiet(lastDate, archiveEnd) {
  return daysBetween(lastDate, archiveEnd) > QUIET_AFTER_DAYS;
}

export function statusRank(band) {
  if (band === "poor") return 0;
  if (band === "watch") return 1;
  if (band === "unknown") return 2;
  return 3;
}

export function latestReading(station) {
  return station.readings[station.readings.length - 1];
}

export function snapshot(station, archiveEnd) {
  const latest = latestReading(station);
  const quiet = latest ? isQuiet(latest.date, archiveEnd) : true;
  return {
    station,
    latest,
    status: latest ? statusForReading(latest) : { band: "unknown", drivers: [], checked: [] },
    quiet,
  };
}

export function sortSnapshots(stations, archiveEnd) {
  return stations
    .map((s) => snapshot(s, archiveEnd))
    .sort((a, b) => {
      if (a.quiet !== b.quiet) return a.quiet ? 1 : -1;
      const band = statusRank(a.status.band) - statusRank(b.status.band);
      if (band !== 0) return band;
      return (a.latest?.o2 ?? 999) - (b.latest?.o2 ?? 999);
    });
}

export function paramMeta(network, key) {
  return network.parameters.find((p) => p.key === key);
}

export async function loadNetwork() {
  const res = await fetch("data/network.json");
  if (!res.ok) throw new Error("Failed to load network.json");
  return res.json();
}

export function qs(name) {
  return new URLSearchParams(location.search).get(name);
}

export function joinList(items) {
  if (items.length <= 1) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

export function homeSummary(network) {
  const end = network.archiveEnd;
  const reporting = network.stations.filter((s) => s.readings.some((r) => r.date === end)).length;
  let low;
  for (const station of network.stations) {
    const o2 = station.readings.find((r) => r.date === end)?.o2;
    if (o2 == null) continue;
    if (!low || o2 < low.o2) low = { station, o2 };
  }
  const reported =
    reporting === network.stations.length
      ? `All ${network.stations.length} stations reported`
      : `${reporting} of ${network.stations.length} stations reported`;
  const oxygen = low
    ? `Lowest oxygen is ${low.station.name} at ${formatValue("o2", low.o2)} mg/l.`
    : "No oxygen reading that day.";
  return `${reported} on ${formatDay(end)}. ${oxygen}`;
}

export function stationSentence(station, archiveEnd) {
  const latest = latestReading(station);
  if (!latest) return "This station has no readings in the archive.";
  const status = statusForReading(latest);
  const date = formatDay(latest.date);
  if (isQuiet(latest.date, archiveEnd)) {
    return `Last reading is ${date}, before the archive ends on ${formatDay(archiveEnd)}.`;
  }
  if (status.band === "unknown") {
    return `The reading on ${date} has no oxygen, saturation, or pH value.`;
  }
  if (status.band === "good") {
    const names = status.checked;
    const verb = names.length === 1 ? "is" : "are";
    return `On ${date}, ${joinList(names)} ${verb} in the good band.`;
  }
  return `On ${date} this station is in the ${status.band} band: ${joinList(status.drivers)}.`;
}

export function renderHeader(active) {
  const links = [
    { href: "index.html#roadmap", id: "roadmap", label: "Roadmap" },
    { href: "index.html#live", id: "live", label: "Live data" },
    { href: "missions.html", id: "missions", label: "Missions" },
    { href: "river.html?r=elbe", id: "elbe", label: "Elbe" },
    { href: "river.html?r=alster", id: "alster", label: "Alster" },
    { href: "methods.html", id: "methods", label: "How we read this" },
  ];
  return `<header class="site-header">
    <div class="site-header__inner">
      <a class="logo" href="index.html">
        <img class="logo-mark" src="favicon.svg" width="28" height="28" alt="" />
        <span>MazuWater</span>
      </a>
      <nav class="nav" aria-label="Main">
        ${links
          .map(
            (l) =>
              `<a href="${l.href}" class="${active === l.id ? "is-active" : ""}">${l.label}</a>`,
          )
          .join("")}
      </nav>
    </div>
  </header>`;
}

export function renderFooter(network) {
  const src = network?.source ?? "Hamburger Wassergütemessnetz";
  const range =
    network != null
      ? ` Daily archive ${formatDay(network.archiveStart)} to ${formatDay(network.archiveEnd)}.`
      : "";
  return `<footer class="site-footer"><div class="wrap">MazuWater · ${src}.${range}</div></footer>`;
}

export function bandClass(band) {
  if (band === "good") return "pill-live";
  if (band === "watch") return "pill-watch";
  if (band === "poor") return "pill-poor";
  return "pill-later";
}
