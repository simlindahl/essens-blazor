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
copytree(work / "pilot/wwwroot", site)
copytree(work / "showcase/wwwroot", site / "galleri")

for directory, current, app_base in [(site, "pilot", base), (site / "galleri", "gallery", base + "galleri/")]:
    index = directory / "index.html"
    raw = index.read_text(encoding="utf-8")
    assert raw.count('<base href="/">') == 1 and raw.count('<!-- pages-navigation -->') == 1
    import_map = re.search(r'<script type="importmap">\s*(.*?)\s*</script>', raw, re.S)
    assert import_map and json.loads(import_map.group(1)).get("imports"), f"{index} saknar import map"
    runtime = re.search(r'<script src="(_framework/blazor\.webassembly\.[^"]+\.js)"', raw)
    assert runtime and (directory / runtime.group(1)).is_file(), f"{index} saknar versionsmärkt runtime"
    links = (
        ('pilot', base, 'Inställningspilot'),
        ('gallery', base + 'galleri/', 'Komponentgalleri'),
    )
    navigation = '<nav class="preview-nav" aria-label="ESSENS Blazor">'
    for key, href, label in links:
        selected = ' aria-current="page"' if key == current else ""
        navigation += f'<a href="{href}"{selected}>{label}</a>'
    navigation += '</nav>'
    raw = raw.replace('<base href="/">', f'<base href="{app_base}">')
    raw = raw.replace('<!-- pages-navigation -->', navigation)
    index.write_text(raw, encoding="utf-8", newline="\n")

# GitHub Pages serves a static index for direct visits to each Blazor reference route.
gallery = site / "galleri"
for route in ("lasvy", "installningar", "resurser"):
    destination = gallery / "referenser" / route
    destination.mkdir(parents=True)
    (destination / "index.html").write_bytes((gallery / "index.html").read_bytes())

(site / ".nojekyll").touch()
PY

mkdir -p artifacts
if [[ -e artifacts/pages || -L artifacts/pages ]]; then
    mv -- artifacts/pages "$work/previous"
fi
mv -- "$work/site" artifacts/pages
