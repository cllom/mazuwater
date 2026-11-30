const DEPLOY_BASES = [
  {
    id: "hafencity",
    name: "HafenCity deploy",
    river: "elbe",
    lat: 53.5408,
    lon: 9.9915,
    blurb: "Launch on the Norderelbe off HafenCity toward cleanup legs."
  },
  {
    id: "seemannshoft-dock",
    name: "Seemannsh\xF6ft dock",
    river: "elbe",
    lat: 53.542,
    lon: 9.882,
    blurb: "Western Elbe staging in the fairway near the monitoring station."
  },
  {
    id: "binnenalster",
    name: "Binnenalster dock",
    river: "alster",
    lat: 53.5535,
    lon: 9.9945,
    blurb: "Central Alster launch for Au\xDFenalster and upper legs."
  }
];
const CLEANUP_TARGETS = [
  {
    id: "elbe-blankenese-reach",
    name: "Blankenese reach",
    river: "elbe",
    lat: 53.5554,
    lon: 9.811,
    priority: "high",
    reason: "Downstream Elbe stretch flagged for low oxygen watch."
  },
  {
    id: "elbe-seemannshoft-bay",
    name: "Seemannsh\xF6ft bay",
    river: "elbe",
    lat: 53.542,
    lon: 9.882,
    priority: "high",
    reason: "Harbour mouth concentration zone."
  },
  {
    id: "elbe-norderelbe",
    name: "Norderelbe mid",
    river: "elbe",
    lat: 53.505,
    lon: 10.053,
    priority: "medium",
    reason: "Corridor between harbour and Bunthaus."
  },
  {
    id: "elbe-bunthaus-fork",
    name: "Bunth\xE4user Spitze",
    river: "elbe",
    lat: 53.4585,
    lon: 10.069,
    priority: "medium",
    reason: "Fork of Norder- and S\xFCderelbe."
  },
  {
    id: "alster-aussen",
    name: "Au\xDFenalster south",
    river: "alster",
    lat: 53.5615,
    lon: 9.9985,
    priority: "high",
    reason: "Near Lombardsbr\xFCcke monitoring site."
  },
  {
    id: "alster-mid",
    name: "Au\xDFenalster north",
    river: "alster",
    lat: 53.578,
    lon: 10.004,
    priority: "medium",
    reason: "Mid-basin surface debris sweep."
  },
  {
    id: "alster-haselknick",
    name: "Upper Alster Haselknick",
    river: "alster",
    lat: 53.661,
    lon: 10.086,
    priority: "low",
    reason: "Upstream feeder before the lake basin."
  }
];
const ELBE_CORRIDOR = [
  // Blankenese → Seemannshöft (Unterelbe fairway)
  { lat: 53.5554, lon: 9.811 },
  { lat: 53.5545, lon: 9.818 },
  { lat: 53.5532, lon: 9.826 },
  { lat: 53.5515, lon: 9.835 },
  { lat: 53.5495, lon: 9.844 },
  { lat: 53.5475, lon: 9.853 },
  { lat: 53.5458, lon: 9.862 },
  { lat: 53.5442, lon: 9.872 },
  { lat: 53.542, lon: 9.882 },
  // Seemannshöft → St. Pauli (stay mid-channel)
  { lat: 53.5418, lon: 9.892 },
  { lat: 53.5422, lon: 9.902 },
  { lat: 53.5428, lon: 9.912 },
  { lat: 53.5435, lon: 9.922 },
  { lat: 53.544, lon: 9.932 },
  { lat: 53.5443, lon: 9.942 },
  { lat: 53.5445, lon: 9.952 },
  { lat: 53.5447, lon: 9.962 },
  { lat: 53.5448, lon: 9.97 },
  // St. Pauli → HafenCity mouth → Elbbrücken (Norderelbe)
  { lat: 53.5435, lon: 9.98 },
  { lat: 53.542, lon: 9.988 },
  { lat: 53.5408, lon: 9.9915 },
  { lat: 53.5392, lon: 9.998 },
  { lat: 53.537, lon: 10.004 },
  { lat: 53.5345, lon: 10.01 },
  { lat: 53.5315, lon: 10.015 },
  { lat: 53.528, lon: 10.02 },
  { lat: 53.524, lon: 10.026 },
  { lat: 53.52, lon: 10.032 },
  { lat: 53.516, lon: 10.038 },
  { lat: 53.512, lon: 10.044 },
  { lat: 53.508, lon: 10.049 },
  // Norderelbe mid → Bunthaus: stay east of Wilhelmsburg / Moorwerder
  { lat: 53.505, lon: 10.053 },
  { lat: 53.501, lon: 10.056 },
  { lat: 53.497, lon: 10.059 },
  { lat: 53.493, lon: 10.062 },
  { lat: 53.489, lon: 10.065 },
  { lat: 53.485, lon: 10.068 },
  { lat: 53.481, lon: 10.07 },
  { lat: 53.477, lon: 10.072 },
  { lat: 53.473, lon: 10.073 },
  { lat: 53.469, lon: 10.074 },
  { lat: 53.465, lon: 10.074 },
  { lat: 53.4615, lon: 10.072 },
  { lat: 53.4585, lon: 10.069 }
];
const ALSTER_CORRIDOR = [
  // Binnenalster → Außenalster (lake basins)
  { lat: 53.5522, lon: 9.994 },
  { lat: 53.5535, lon: 9.9945 },
  { lat: 53.5555, lon: 9.996 },
  { lat: 53.5575, lon: 9.997 },
  { lat: 53.5615, lon: 9.9985 },
  { lat: 53.566, lon: 10 },
  { lat: 53.571, lon: 10.0015 },
  { lat: 53.578, lon: 10.004 },
  { lat: 53.583, lon: 10.006 },
  { lat: 53.5875, lon: 10.008 },
  // Upper Alster river (follows the channel, not a land chord)
  { lat: 53.592, lon: 10.012 },
  { lat: 53.597, lon: 10.018 },
  { lat: 53.603, lon: 10.024 },
  { lat: 53.61, lon: 10.032 },
  { lat: 53.617, lon: 10.04 },
  { lat: 53.624, lon: 10.048 },
  { lat: 53.632, lon: 10.056 },
  { lat: 53.64, lon: 10.065 },
  { lat: 53.648, lon: 10.074 },
  { lat: 53.655, lon: 10.08 },
  { lat: 53.661, lon: 10.086 }
];
function haversineKm(a, b) {
  const r = 6371;
  const dLat = (b.lat - a.lat) * Math.PI / 180;
  const dLon = (b.lon - a.lon) * Math.PI / 180;
  const lat1 = a.lat * Math.PI / 180;
  const lat2 = b.lat * Math.PI / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * r * Math.asin(Math.sqrt(h));
}
function corridorFor(river) {
  return river === "elbe" ? ELBE_CORRIDOR : ALSTER_CORRIDOR;
}
function nearestIndex(point, corridor) {
  let best = 0;
  let bestDist = Infinity;
  corridor.forEach((node, index) => {
    const d = haversineKm(point, node);
    if (d < bestDist) {
      bestDist = d;
      best = index;
    }
  });
  return best;
}
function snapToCorridor(point, corridor) {
  const node = corridor[nearestIndex(point, corridor)];
  return { lat: node.lat, lon: node.lon };
}
function orderTargets(_base, targets) {
  if (targets.length === 0) return [];
  const river = targets[0].river;
  const corridor = corridorFor(river);
  return [...targets].sort(
    (a, b) => nearestIndex(a, corridor) - nearestIndex(b, corridor)
  );
}
function planPath(base, targets) {
  if (targets.length === 0) {
    const river2 = base.river === "both" ? "elbe" : base.river;
    return [snapToCorridor(base, corridorFor(river2))];
  }
  const river = targets.every((t) => t.river === targets[0].river) ? targets[0].river : base.river === "both" ? targets[0].river : base.river;
  const corridor = corridorFor(river);
  const ordered = orderTargets(
    base,
    targets.filter((t) => t.river === river)
  );
  const startIdx = nearestIndex(base, corridor);
  const path = [{ ...corridor[startIdx] }];
  let cursor = startIdx;
  for (const target of ordered) {
    const goal = nearestIndex(target, corridor);
    appendCorridor(path, corridor, cursor, goal);
    cursor = goal;
  }
  appendCorridor(path, corridor, cursor, startIdx);
  return path;
}
function appendCorridor(path, corridor, from, to) {
  if (from === to) return;
  const step = to > from ? 1 : -1;
  for (let i = from + step; step > 0 ? i <= to : i >= to; i += step) {
    path.push({ ...corridor[i] });
  }
}
function pathLengthKm(path) {
  let sum = 0;
  for (let i = 1; i < path.length; i += 1) {
    sum += haversineKm(path[i - 1], path[i]);
  }
  return sum;
}
function estimateMinutes(km) {
  return Math.round(km / 6 * 60);
}
function bearingDegrees(a, b) {
  const lat1 = a.lat * Math.PI / 180;
  const lat2 = b.lat * Math.PI / 180;
  const dLon = (b.lon - a.lon) * Math.PI / 180;
  const y = Math.sin(dLon) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
  return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
}
function densifyPath(path, stepKm = 0.03) {
  if (path.length < 2) return path;
  const out = [{ ...path[0] }];
  for (let i = 1; i < path.length; i += 1) {
    const a = path[i - 1];
    const b = path[i];
    const dist = haversineKm(a, b);
    const steps = Math.max(1, Math.ceil(dist / stepKm));
    for (let s = 1; s <= steps; s += 1) {
      const t = s / steps;
      out.push({
        lat: a.lat + (b.lat - a.lat) * t,
        lon: a.lon + (b.lon - a.lon) * t
      });
    }
  }
  return out;
}
function distanceKm(a, b) {
  return haversineKm(a, b);
}
export {
  CLEANUP_TARGETS,
  DEPLOY_BASES,
  bearingDegrees,
  densifyPath,
  distanceKm,
  estimateMinutes,
  orderTargets,
  pathLengthKm,
  planPath
};
