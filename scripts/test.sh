#!/usr/bin/env bash
# Run the automated tests one file at a time. The two exhaustive path simulations
# (tests/paths.test.mjs and tests/paths-inattentive.test.mjs) each hold millions of
# states in memory (about 3 GB and 2 GB at peak); running them concurrently, as
# `node --test` does by default, can exhaust the 4 GB default heap or the machine's
# free memory. Sequential runs keep complete coverage at the cost of a longer run.
set -euo pipefail
cd "$(dirname "$0")/.."
exec node --test --test-concurrency=1 "$@" tests/
