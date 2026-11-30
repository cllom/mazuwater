# MazuWater

Static investor pitch site for **MazuGrid / MazuWater** — Hamburg water intelligence, problem narrative, and three-phase roadmap.

## Preview online

GitHub Pages URL (after the first deploy):

**https://cllom.github.io/mazuwater/**

## Local preview

Open `index.html` in a browser, or from this folder:

```bash
python3 -m http.server 8080
```

Then visit http://localhost:8080

## Deploy over SSH

SSH to GitHub is already set up for this machine (`git@github.com:cllom/mazuwater.git`).

```bash
chmod +x deploy.sh
./deploy.sh
```

Or manually:

```bash
git add -A
git commit -m "Update site"
git push origin main
```

The workflow in `.github/workflows/pages.yml` publishes the site on every push to `main`.
