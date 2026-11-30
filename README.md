# MazuWater

Complete static site for **MazuGrid / MazuWater**: investor pitch, live Hamburg WGMN archive, river & station views with charts, methods, and Phase 3 mission planner.

## Pages

| Page | URL |
| --- | --- |
| Home (pitch + live data) | `/` or `index.html` |
| Elbe / Alster | `river.html?r=elbe` · `river.html?r=alster` |
| Station charts | `station.html?s=blankenese` (etc.) |
| Methods | `methods.html` |
| Mission planner | `missions.html` |

Data: `data/network.json` (Hamburg water archive).

## Preview online

**https://cllom.github.io/mazuwater/**  
Custom domain (if DNS is set): **https://mazuwater.com**

One-time Pages setup: [Settings → Pages](https://github.com/cllom/mazuwater/settings/pages) → Source **GitHub Actions**.

## Local preview

```bash
python3 -m http.server 8080
```

Open http://localhost:8080

## Deploy (SSH)

```bash
./deploy.sh
```

Remote: `git@github.com:cllom/mazuwater.git`
