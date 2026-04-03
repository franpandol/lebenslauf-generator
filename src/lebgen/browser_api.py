"""Browser/Pyodide entry points (no FastAPI)."""

from typing import cast

from pydantic import ValidationError

from lebgen.i18n import Language
from lebgen.renderer import RenderError, render_html
from lebgen.web.schemas import WebFormPayload


def render_cv_preview(
    personal_json: str,
    experience_json: str,
    lang: str,
    theme: str = "modern",
) -> dict[str, str | None]:
    """Parse JSON, validate, and render CV HTML for iframe preview.

    Args:
        personal_json: Raw personal JSON string
        experience_json: Raw experience JSON string
        lang: Language code for CV labels (en, es, or de)
        theme: Theme name (only modern is supported)

    Returns:
        On success: ``preview_html`` is the document string, ``error`` is None.
        On failure: ``preview_html`` is empty, ``error`` is a message for the UI.
    """
    try:
        payload = WebFormPayload(
            personal_json=personal_json,
            experience_json=experience_json,
            lang=lang,
            theme=theme,
        )
        personal, experience = payload.parse_models()
        preview_html = render_html(
            personal=personal,
            experience=experience,
            lang=cast(Language, payload.lang),
        )
    except (ValueError, ValidationError, RenderError) as exc:
        return {"preview_html": "", "error": str(exc)}
    else:
        return {"preview_html": preview_html, "error": None}
