# Commands

Run all commands from the folder containing `index.html`.

## Start locally

Python:

```bash
python3 -m http.server 8000
```

Windows, if `python3` is not recognized:

```powershell
py -m http.server 8000
```

Node.js alternative:

```bash
npx --yes http-server . -p 8000
```

Open <http://localhost:8000>. Stop the server with `Ctrl+C`.

## Quick validation

```bash
node --check js/main.js
node --check js/scene.js
node --check js/data.js
node --check js/experiment-worker.js
python3 -m json.tool data/intersections.json > /dev/null
python3 -m json.tool data/published-study.json > /dev/null
```

## Create a fresh ZIP

Run this command from the parent directory:

```bash
zip -r NYC-Daylighting-Lab-Starter.zip daylighting-lab \
  -x "*/.DS_Store" "*/__MACOSX/*"
```

## GitHub Pages

1. Create an empty repository.
2. Copy this folder's contents to the repository root.
3. Commit and push:

```bash
git init
git add .
git commit -m "Add NYC Daylighting Lab"
git branch -M main
git remote add origin YOUR_REPOSITORY_URL
git push -u origin main
```

4. In the GitHub repository settings, open **Pages**, select **Deploy from a
   branch**, then choose `main` and `/ (root)`.

The application has no secrets and needs no server-side environment variables.
