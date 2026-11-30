/** Chart.js multi-parameter station chart. Expects global Chart. */

import { addDays, eachDay, formatDay, formatValue } from "./core.js";

const RANGES = [
  { id: "7", label: "7 days", days: 7 },
  { id: "30", label: "30 days", days: 30 },
  { id: "90", label: "90 days", days: 90 },
  { id: "365", label: "1 year", days: 365 },
  { id: "all", label: "All", days: null },
];

const COLORS = [
  "#1d6d86",
  "#8a4e09",
  "#8e2d2d",
  "#1f6b45",
  "#6b5b95",
  "#d64161",
  "#feb236",
  "#86af49",
  "#6b7b8c",
  "#b5651d",
];

export function mountReadingChart({
  host,
  readings,
  parameters,
  archiveStart,
  archiveEnd,
  defaultEnd,
}) {
  const initial = parameters.some((p) => p.key === "o2") ? "o2" : parameters[0]?.key;
  let selected = initial ? [initial] : [];
  let range = "30";
  let chart;

  host.innerHTML = `
    <div class="chart-toolbar" data-ranges></div>
    <div class="chart-toolbar" data-params></div>
    <div class="chart-canvas-wrap"><canvas></canvas></div>
    <p class="chart-empty" hidden>No values in this range for the selected parameters.</p>
  `;

  const rangesEl = host.querySelector("[data-ranges]");
  const paramsEl = host.querySelector("[data-params]");
  const canvas = host.querySelector("canvas");
  const empty = host.querySelector(".chart-empty");

  function paintToolbar() {
    rangesEl.innerHTML = RANGES.map(
      (item) =>
        `<button type="button" class="chip ${range === item.id ? "is-on" : ""}" data-range="${item.id}">${item.label}</button>`,
    ).join("");
    paramsEl.innerHTML =
      `<button type="button" class="chip" data-all>All</button>` +
      parameters
        .map(
          (p) =>
            `<button type="button" class="chip ${selected.includes(p.key) ? "is-on" : ""}" data-key="${p.key}">${p.short}</button>`,
        )
        .join("");
  }

  function buildData() {
    const choice = RANGES.find((item) => item.id === range) ?? RANGES[1];
    const end = defaultEnd < archiveEnd ? defaultEnd : archiveEnd;
    const start =
      choice.days == null
        ? archiveStart
        : archiveStart > addDays(end, -(choice.days - 1))
          ? archiveStart
          : addDays(end, -(choice.days - 1));
    const byDate = new Map(readings.map((r) => [r.date, r]));
    return eachDay(start, end).map((date) => {
      const reading = byDate.get(date);
      const row = { date };
      for (const key of selected) {
        row[key] = reading?.[key] ?? null;
      }
      return row;
    });
  }

  function render() {
    paintToolbar();
    const data = buildData();
    const hasPoint = data.some((row) => selected.some((key) => row[key] != null));
    empty.hidden = hasPoint;
    canvas.parentElement.hidden = !hasPoint;
    if (chart) chart.destroy();
    if (!hasPoint) return;

    chart = new Chart(canvas, {
      type: "line",
      data: {
        labels: data.map((row) => row.date),
        datasets: selected.map((key, i) => {
          const meta = parameters.find((p) => p.key === key);
          return {
            label: meta ? `${meta.short}${meta.unit ? ` (${meta.unit})` : ""}` : key,
            data: data.map((row) => row[key]),
            borderColor: COLORS[i % COLORS.length],
            backgroundColor: COLORS[i % COLORS.length],
            spanGaps: false,
            tension: 0.15,
            pointRadius: 0,
            borderWidth: 2,
          };
        }),
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { position: "bottom" },
          tooltip: {
            callbacks: {
              title(items) {
                return items[0] ? formatDay(items[0].label) : "";
              },
              label(ctx) {
                const key = selected[ctx.datasetIndex];
                const v = ctx.parsed.y;
                if (v == null) return `${ctx.dataset.label}: —`;
                return `${ctx.dataset.label}: ${formatValue(key, v)}`;
              },
            },
          },
        },
        scales: {
          x: {
            ticks: {
              maxTicksLimit: 8,
              callback(value, index) {
                const label = this.getLabelForValue(value);
                return index % Math.ceil(data.length / 6) === 0 ? formatDay(label) : "";
              },
            },
          },
          y: { beginAtZero: false },
        },
      },
    });
  }

  host.addEventListener("click", (event) => {
    const t = event.target;
    if (!(t instanceof HTMLElement)) return;
    if (t.dataset.range) {
      range = t.dataset.range;
      render();
    } else if (t.dataset.all != null) {
      selected = parameters.map((p) => p.key);
      render();
    } else if (t.dataset.key) {
      const key = t.dataset.key;
      if (selected.includes(key)) {
        if (selected.length > 1) selected = selected.filter((k) => k !== key);
      } else {
        selected = [...selected, key];
      }
      render();
    }
  });

  render();
  return () => chart?.destroy();
}
