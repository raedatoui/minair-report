#!/usr/bin/env bash
# Run the whole e2e suite in containers, from an empty database. Arguments go to Playwright.
set -euo pipefail
cd "$(dirname "$0")/.."

# A project of its own, without compose.override.yaml: separate from `pnpm stack:up` and without published ports.
stack() {
    docker compose --project-name minair-report-test --file compose.yaml --profile test "$@"
}

finish() {
    if [ "$?" -ne 0 ]; then
        mkdir -p test-results
        stack logs --no-color > test-results/stack.log
        echo 'Container logs: test-results/stack.log' >&2
    fi
    stack down --volumes
}

trap finish EXIT
stack down --volumes
stack build
stack run --rm e2e "$@"
