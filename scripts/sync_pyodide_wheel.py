#!/usr/bin/env python3
"""Copy the latest lebgen wheel from dist/ into web/wheels/ for the Pyodide UI.

Prefer ``uv run lebgen build-web`` to run ``uv build`` and sync in one step.
"""

from __future__ import annotations

import sys
from pathlib import Path

from lebgen.pyodide_wheel import NoWheelError, sync_wheel_to_web


def main() -> None:
    repo = Path(__file__).resolve().parents[1]
    try:
        dest = sync_wheel_to_web(repo)
    except NoWheelError as exc:
        print(str(exc), file=sys.stderr)
        sys.exit(1)
    manifest = repo / "web" / "wheels" / "manifest.json"
    print(f"Copied {dest.name} -> {dest}")
    print(f"Wrote {manifest}")


if __name__ == "__main__":
    main()
