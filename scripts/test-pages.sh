#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."
site="${1:-artifacts/pages}"
site="$(realpath "$site")"
test -f "$site/index.html"
test -f "$site/galleri/index.html"

root="$(mktemp -d)"
ln -s -- "$site" "$root/essens-blazor"
python3 -u -m http.server 5187 --bind 127.0.0.1 --directory "$root" >"$root/server.log" 2>&1 &
server_pid=$!
trap 'kill "$server_pid" 2>/dev/null || true; rm -rf -- "$root"' EXIT

for _ in {1..20}; do
    if curl -fs -o /dev/null http://127.0.0.1:5187/essens-blazor/; then
        npm --prefix tests test
        exit
    fi
    sleep .25
done

cat "$root/server.log" >&2
exit 1
