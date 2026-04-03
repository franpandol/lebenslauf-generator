"""Schemas and parsing helpers for web form input."""

import json

from pydantic import BaseModel, Field, ValidationError, field_validator

from lebgen.i18n import CV_OUTPUT_LANG_CODES
from lebgen.models import Experience, Personal


class WebFormPayload(BaseModel):
    """User-submitted form payload for preview and PDF generation."""

    personal_json: str = Field(min_length=2)
    experience_json: str = Field(min_length=2)
    # Use ``str`` (not ``Language``) so Pyodide/Pydantic never applies a narrowed Literal schema.
    lang: str = "en"
    theme: str = "modern"

    @field_validator("lang")
    @classmethod
    def validate_lang(cls, value: str) -> str:
        """Accept en/es/de without relying on Pydantic ``Literal`` schema (Pyodide-safe)."""
        if value not in CV_OUTPUT_LANG_CODES:
            allowed = ", ".join(sorted(CV_OUTPUT_LANG_CODES))
            raise ValueError(f"lang must be one of: {allowed}")
        return value

    @field_validator("theme")
    @classmethod
    def validate_theme(cls, value: str) -> str:
        """Keep the web contract stable while only supporting modern."""
        if value != "modern":
            raise ValueError("Only the 'modern' theme is currently available.")
        return value

    def parse_models(self) -> tuple[Personal, Experience]:
        """Parse and validate JSON payloads into domain models."""
        try:
            personal_data = json.loads(self.personal_json)
            experience_data = json.loads(self.experience_json)
        except json.JSONDecodeError as exc:
            raise ValueError(f"Invalid JSON: {exc.msg}") from exc

        try:
            personal = Personal.model_validate(personal_data)
            experience = Experience.model_validate(experience_data)
        except ValidationError as exc:
            raise ValueError(f"Validation error: {exc}") from exc

        return personal, experience
