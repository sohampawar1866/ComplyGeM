#!/usr/bin/env bash
# ==============================================================================
# ComplyGeM Master Quick Runner Shortcut
# ==============================================================================

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
exec "${BASH:-bash}" "$SCRIPT_DIR/scripts/start-all.sh" "$@"
