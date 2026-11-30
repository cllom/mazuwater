# MazuWater

Static investor pitch site for **MazuGrid / MazuWater** — Hamburg water intelligence, problem narrative, and three-phase roadmap.

## Preview online

**https://cllom.github.io/mazuwater/**

### One-time: turn on GitHub Pages

1. Open https://github.com/cllom/mazuwater/settings/pages  
2. Under **Build and deployment → Source**, choose **GitHub Actions**  
3. Wait for the **Deploy GitHub Pages** workflow to finish (Actions tab)

## Local preview

```bash
python3 -m http.server 8080
```

Visit http://localhost:8080

## Deploy over SSH

SSH already works on this Mac (`ssh -T git@github.com` → `Hi cllom!`). Remote: `git@github.com:cllom/mazuwater.git`.

```bash
./deploy.sh
```
