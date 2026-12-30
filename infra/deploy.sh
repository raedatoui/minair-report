#!/usr/bin/env bash
# Deploys the website to Firebase Hosting (site and project: firebase.json, .firebaserc). Lint, types and unit tests must pass first.
set -euo pipefail
cd "$(dirname "$0")/.."

# Git ignores these folders. A deploy from a checkout without them would remove their files from the live site.
for dir in apps/web/public/images apps/web/public/data/history; do
    if [ -z "$(ls -A "$dir" 2> /dev/null)" ]; then
        echo "Stopped: $dir is missing or empty. Deploying would remove its files from the live site." >&2
        exit 1
    fi
done

pnpm verify
pnpm build:web
pnpm exec firebase deploy --only hosting
