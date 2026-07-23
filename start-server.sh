#!/usr/bin/env sh
set -eu
SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
cd "$SCRIPT_DIR"
printf '%s\n' "NYC Daylighting Lab: http://localhost:8000"
python3 -m http.server 8000
