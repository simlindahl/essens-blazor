#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."
base_path="${1:-/essens-blazor/}"

if [[ ! "$base_path" =~ ^/([A-Za-z0-9._-]+/)*$ || "$base_path" == *"/../"* || "$base_path" == *"/./"* ]]; then
    echo "Ange en basväg med inledande och avslutande snedstreck." >&2
    exit 2
fi

work="$(mktemp -d "$PWD/artifacts-pages.XXXXXX")"
trap 'rm -rf -- "$work"' EXIT

dotnet pack src/Essens.Blazor -c Release -o artifacts/packages
dotnet restore examples/Essens.Blazor.Pilot --configfile NuGet.pilot.config
dotnet publish examples/Essens.Blazor.Pilot -c Release --no-restore -o "$work/pilot"
dotnet publish examples/Essens.Blazor.Showcase -c Release -o "$work/showcase"

python3 - "$work" "$base_path" <<'PY'
from pathlib import Path
from shutil import copytree
import json
import re
import sys

work, base = Path(sys.argv[1]), sys.argv[2]
site = work / "site"
copytree(Path("examples/Pages"), site)
copytree(work / "pilot/wwwroot", site / "demo")
copytree(work / "showcase/wwwroot", site / "galleri")

def navigation(current):
    links = (
        ('home', base, 'ESSENS Blazor'),
        ('gallery', base + 'galleri/', 'Komponenter'),
        ('pilot', base + 'demo/', 'Demo'),
        ('install', base + '#kom-igang', 'Kom igång'),
    )
    nav = '<header class="preview-header"><nav class="preview-nav" aria-label="Huvudmeny">'
    for key, href, label in links:
        selected = ' aria-current="page"' if key == current else ""
        brand = ' class="preview-brand"' if key == "home" else ""
        nav += f'<a href="{href}"{brand}{selected}>{label}</a>'
    return nav + '</nav></header>'

def write_index(index, raw, current):
    marker = '<!-- pages-navigation -->'
    assert raw.count(marker) == 1, f"{index} saknar navigationsmarkör"
    index.write_text(raw.replace(marker, navigation(current)), encoding="utf-8", newline="\n")

home = site / "index.html"
write_index(home, home.read_text(encoding="utf-8"), "home")

for directory, current in [("demo", "pilot"), ("galleri", "gallery")]:
    app = site / directory
    index = app / "index.html"
    raw = index.read_text(encoding="utf-8")
    assert raw.count('<base href="/">') == 1
    import_map = re.search(r'<script type="importmap">\s*(.*?)\s*</script>', raw, re.S)
    assert import_map and json.loads(import_map.group(1)).get("imports"), f"{index} saknar import map"
    runtime = re.search(r'<script src="(_framework/blazor\.webassembly\.[^"]+\.js)"', raw)
    assert runtime and (app / runtime.group(1)).is_file(), f"{index} saknar versionsmärkt runtime"
    raw = raw.replace('<base href="/">', f'<base href="{base}{directory}/">')
    raw = raw.replace('<link rel="stylesheet" href="shell.css">', '<link rel="stylesheet" href="../site.css">\n    <link rel="stylesheet" href="shell.css">')
    write_index(index, raw, current)

# GitHub Pages serves a static index for direct visits to each Blazor reference route.
gallery = site / "galleri"
reference_index = (gallery / "index.html").read_text(encoding="utf-8").replace('aria-current="page"', 'aria-current="location"')
for route in ("lasvy", "installningar", "resurser"):
    destination = gallery / "referenser" / route
    destination.mkdir(parents=True)
    (destination / "index.html").write_text(reference_index, encoding="utf-8", newline="\n")

data_route = gallery / "data"
data_route.mkdir(exist_ok=True)
(data_route / "index.html").write_text(reference_index, encoding="utf-8", newline="\n")

(site / ".nojekyll").touch()
PY

mkdir -p artifacts
if [[ -e artifacts/pages || -L artifacts/pages ]]; then
    mv -- artifacts/pages "$work/previous"
fi
mv -- "$work/site" artifacts/pages
