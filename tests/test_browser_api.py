"""Tests for Pyodide/browser preview API."""

from lebgen.browser_api import render_cv_preview


def _valid_personal() -> str:
    return '{"full_name":"Jane Doe","contact":{"email":"jane@example.com"}}'


def _valid_experience() -> str:
    return '{"experiences":[],"education":[],"skills":{}}'


def test_render_cv_preview_success():
    """Valid JSON yields HTML and no error."""
    result = render_cv_preview(
        _valid_personal(),
        _valid_experience(),
        "en",
        "modern",
    )

    assert result["error"] is None
    assert result["preview_html"]
    assert "<!DOCTYPE html>" in result["preview_html"]
    assert "Jane Doe" in result["preview_html"]


def test_render_cv_preview_german():
    """German CV language is accepted (must match WebFormPayload / Language)."""
    result = render_cv_preview(
        _valid_personal(),
        _valid_experience(),
        "de",
        "modern",
    )

    assert result["error"] is None
    assert result["preview_html"]
    assert "Jane Doe" in result["preview_html"]


def test_render_cv_preview_invalid_json():
    """Malformed JSON returns an error."""
    result = render_cv_preview(
        "{",
        _valid_experience(),
        "en",
    )

    assert result["preview_html"] == ""
    assert result["error"] is not None
    assert "json" in result["error"].lower()


def test_render_cv_preview_invalid_lang():
    """Invalid language is rejected."""
    result = render_cv_preview(
        _valid_personal(),
        _valid_experience(),
        "fr",
    )

    assert result["preview_html"] == ""
    assert result["error"] is not None
