#!/usr/bin/env bash
# Runs the full validator from the Swift package beside the archive that has the `omen-archive` tool, or
# from the one OMEN_ARCHIVE_PACKAGE names. A clone of the archive alone has no such package: there the
# script checks only the schemas, and its last line says so.
set -euo pipefail

archive_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
package_root="${OMEN_ARCHIVE_PACKAGE:-${archive_root}/..}"

if grep -qs 'executableTarget(name: "omen-archive"' "${package_root}/Package.swift"; then
  package_root="$(cd "${package_root}" && pwd)"
  echo "Validating ${archive_root} with omen-archive from ${package_root}."
  exec swift run --package-path "${package_root}" omen-archive validate "${archive_root}"
fi

if [[ -n "${OMEN_ARCHIVE_PACKAGE:-}" ]]; then
  echo "OMEN_ARCHIVE_PACKAGE names ${package_root}, which has no Swift package with the omen-archive tool." >&2
  exit 1
fi
if ! command -v node >/dev/null 2>&1; then
  echo "Nothing was checked: the full validator isn't here, and the schema check needs Node.js." >&2
  exit 1
fi

node "${archive_root}/scripts/check-schemas.mjs"
echo "Only the schemas were checked. Full validation (links, rule identities and mechanics) did not run."
