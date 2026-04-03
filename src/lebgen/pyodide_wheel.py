"""Copy built wheels into ``web/wheels/`` for the static Pyodide app."""

from __future__ import annotations

import json
import re
import shutil
from pathlib import Path

_WHEEL_SEMVER_RE = re.compile(r"^lebgen-(\d+\.\d+\.\d+)-py3-none-any\.whl$")


def _package_version_from_wheel_filename(filename: str) -> str:
    m = _WHEEL_SEMVER_RE.match(filename)
    return m.group(1) if m else "0.0.0"


class NoWheelError(FileNotFoundError):
    """Raised when ``dist/`` has no matching lebgen wheel."""


def sync_wheel_to_web(repo_root: Path) -> Path:
    """Copy the latest ``lebgen-*-py3-none-any.whl`` from ``dist/`` into ``web/wheels/`` and write ``manifest.json``.

    Args:
        repo_root: Repository root (directory containing ``dist/`` and ``web/``).

    Returns:
        Path to the copied wheel file.

    Raises:
        NoWheelError: If no matching wheel exists under ``dist/``.
    """
    dist_dir = repo_root / "dist"
    whls = sorted(dist_dir.glob("lebgen-*-py3-none-any.whl"))
    if not whls:
        raise NoWheelError("No wheel found in dist/. Run: uv build")

    chosen = whls[-1]
    dest_dir = repo_root / "web" / "wheels"
    dest_dir.mkdir(parents=True, exist_ok=True)
    dest = dest_dir / chosen.name
    shutil.copy(chosen, dest)
    manifest = dest_dir / "manifest.json"
    pkg_ver = _package_version_from_wheel_filename(chosen.name)
    manifest.write_text(
        json.dumps(
            {"wheel": chosen.name, "package_version": pkg_ver},
            indent=2,
        )
        + "\n",
        encoding="utf-8",
    )
    return dest
