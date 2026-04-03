"""Tests for Pyodide wheel sync helpers."""

import json
from pathlib import Path

import pytest

from lebgen.pyodide_wheel import NoWheelError, sync_wheel_to_web


def test_sync_wheel_to_web_copies_and_manifest(tmp_path: Path) -> None:
    dist = tmp_path / "dist"
    dist.mkdir(parents=True)
    whl = dist / "lebgen-9.9.9-py3-none-any.whl"
    whl.write_bytes(b"PK\x03\x04fake")

    dest = sync_wheel_to_web(tmp_path)

    assert dest == tmp_path / "web" / "wheels" / whl.name
    assert dest.read_bytes() == b"PK\x03\x04fake"
    manifest = tmp_path / "web" / "wheels" / "manifest.json"
    data = json.loads(manifest.read_text(encoding="utf-8"))
    assert data == {
        "wheel": "lebgen-9.9.9-py3-none-any.whl",
        "package_version": "9.9.9",
    }


def test_sync_wheel_to_web_no_wheel(tmp_path: Path) -> None:
    (tmp_path / "dist").mkdir()
    with pytest.raises(NoWheelError):
        sync_wheel_to_web(tmp_path)
