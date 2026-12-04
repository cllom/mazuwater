import { formatValue } from "./core.js";

const ORDER = ["tempAir", "tw", "o2", "ot", "ph", "lf", "tb", "cges", "ut", "ai"];

const META = {
  tempAir: { code: "TempAir", label: "Air Temperature", unit: "°C" },
  tw: { code: "Tw", label: "Water Temperature", unit: "°C" },
  o2: { code: "O2", label: "Oxygen Concentration", unit: "mg/l" },
  ot: { code: "OT", label: "Oxygen Saturation", unit: "%" },
  ph: { code: "pH", label: "pH-Value", unit: "" },
  lf: { code: "LF", label: "Conductivity", unit: "µS/cm" },
  tb: { code: "TB", label: "Turbidity", unit: "FNU" },
  cges: { code: "Cges", label: "Chlorophyll", unit: "µg/l" },
  ut: { code: "Ut", label: "UV Absorption", unit: "/m" },
  ai: { code: "AI", label: "Alarm Index", unit: "pts" },
};

function trendFor(current, previous) {
  if (previous == null) return "flat";
  const delta = current - previous;
  const scale = Math.max(Math.abs(previous), 1);
  if (Math.abs(delta) / scale < 0.02) return "flat";
  return delta > 0 ? "up" : "down";
}

export function sensorsFromReadings(latest, previous) {
  if (!latest) return [];
  return ORDER.flatMap((key) => {
    const value = latest[key];
    if (value == null) return [];
    const meta = META[key];
    return [
      {
        key,
        code: meta.code,
        label: meta.label,
        value: formatValue(key, value),
        unit: meta.unit,
        trend: trendFor(value, previous?.[key]),
      },
    ];
  });
}

const PATHS = {
  tempAir: `<path d="M10 14.5V5a2 2 0 1 1 4 0v9.5a3.5 3.5 0 1 1-4 0Z"/><path d="M12 16.5v1"/>`,
  tw: `<path d="M12 3v10.5a3.5 3.5 0 1 0 2.5-3.35"/><path d="M9 8h6"/>`,
  o2: `<circle cx="9" cy="12" r="3.25"/><circle cx="15.5" cy="12" r="2.25"/><path d="M12 9.2c1.1-1.4 2.7-2.2 4.5-2.2"/>`,
  ot: `<path d="M4 16c2.2-3.5 4.4-5.2 8-5.2S17.8 12.5 20 16"/><circle cx="12" cy="10" r="2"/><path d="M8 18h8"/>`,
  ph: `<path d="M8 4v12a3 3 0 0 0 6 0V8"/><path d="M8 8h4"/><path d="M16 12h3"/><path d="M17.5 9.5v5"/>`,
  lf: `<path d="M4 14c2-4 4-6 8-6s6 2 8 6"/><path d="M7 17c1.4-2.5 2.8-3.5 5-3.5s3.6 1 5 3.5"/><circle cx="12" cy="8" r="1.5"/>`,
  tb: `<circle cx="8" cy="9" r="1.4"/><circle cx="14" cy="7" r="1"/><circle cx="16" cy="12" r="1.5"/><circle cx="10" cy="14" r="1.2"/><circle cx="6" cy="15" r="0.9"/><path d="M4 19h16"/>`,
  cges: `<path d="M12 19c-3.2-2.4-5-5-5-8a5 5 0 0 1 10 0c0 3-1.8 5.6-5 8Z"/><path d="M12 9v4"/>`,
  ut: `<path d="M5 16c2.5-6 5-9 7-9s4.5 3 7 9"/><path d="M8 16h8"/><path d="M9.5 12.5h5"/>`,
  ai: `<path d="M12 4v3"/><path d="M12 17v3"/><path d="M6.5 7.5 8.5 9"/><path d="M15.5 15l2 1.5"/><path d="M4 12h3"/><path d="M17 12h3"/><circle cx="12" cy="12" r="3.25"/>`,
};

function iconSvg(kind) {
  const body = PATHS[kind] ?? `<circle cx="12" cy="12" r="7"/>`;
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="sensor-icon">${body}</svg>`;
}

function trendSvg(trend) {
  if (trend === "down") {
    return `<svg viewBox="0 0 10 8" class="trend trend-down" aria-hidden="true"><path d="M5 8 0 0h10Z" fill="currentColor"/></svg>`;
  }
  if (trend === "up") {
    return `<svg viewBox="0 0 10 8" class="trend trend-up" aria-hidden="true"><path d="M5 0 10 8H0Z" fill="currentColor"/></svg>`;
  }
  return `<svg viewBox="0 0 12 10" class="trend trend-flat" aria-hidden="true">
    <rect x="0" y="6" width="2.5" height="4" rx="0.5" fill="currentColor"/>
    <rect x="4.5" y="3.5" width="2.5" height="6.5" rx="0.5" fill="currentColor"/>
    <rect x="9" y="1" width="2.5" height="9" rx="0.5" fill="currentColor"/>
  </svg>`;
}

export function renderSensorStrip(sensors) {
  if (!sensors.length) return "";
  return `<div class="sensor-strip" data-sensor-strip>
    <div class="sensor-strip__scroller" data-sensor-scroll>
      ${sensors
        .map(
          (sensor) => `<div class="sensor-cell">
            <div class="sensor-cell__top">
              <span class="sensor-cell__icon">${iconSvg(sensor.key)}</span>
              <div>
                <div class="sensor-cell__value-row">
                  <span class="sensor-cell__value">${sensor.value}</span>
                  <div class="sensor-cell__meta">
                    ${sensor.unit ? `<span class="sensor-cell__unit">${sensor.unit}</span>` : ""}
                    ${trendSvg(sensor.trend)}
                  </div>
                </div>
              </div>
            </div>
            <p class="sensor-cell__label">${sensor.label}</p>
          </div>`,
        )
        .join("")}
    </div>
    <button type="button" class="sensor-strip__nav sensor-strip__nav--left" data-scroll="-1" aria-label="Scroll sensors left" hidden>‹</button>
    <button type="button" class="sensor-strip__nav sensor-strip__nav--right" data-scroll="1" aria-label="Scroll sensors right" hidden>›</button>
  </div>`;
}

export function bindSensorStrip(root = document) {
  root.querySelectorAll("[data-sensor-strip]").forEach((strip) => {
    const scroller = strip.querySelector("[data-sensor-scroll]");
    const left = strip.querySelector('[data-scroll="-1"]');
    const right = strip.querySelector('[data-scroll="1"]');
    if (!scroller || !left || !right) return;

    function update() {
      left.hidden = scroller.scrollLeft <= 4;
      right.hidden = scroller.scrollLeft + scroller.clientWidth >= scroller.scrollWidth - 4;
    }

    left.addEventListener("click", () => scroller.scrollBy({ left: -220, behavior: "smooth" }));
    right.addEventListener("click", () => scroller.scrollBy({ left: 220, behavior: "smooth" }));
    scroller.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  });
}
