#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "$0")"
if [ -x .runtime/bin/node ]; then export PATH="$PWD/.runtime/bin:$PATH"; fi
exec node node_modules/nuxt/bin/nuxt.mjs dev --host 127.0.0.1
