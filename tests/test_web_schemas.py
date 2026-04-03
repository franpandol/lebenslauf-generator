"""Tests for web form schemas."""

import pytest
from pydantic import ValidationError

from lebgen.web.schemas import WebFormPayload


def test_web_form_payload_accepts_german_lang() -> None:
    p = WebFormPayload(
        personal_json='{"x": 1}',
        experience_json='{"y": 2}',
        lang="de",
        theme="modern",
    )
    assert p.lang == "de"


def test_web_form_payload_rejects_unknown_lang() -> None:
    with pytest.raises(ValidationError) as exc_info:
        WebFormPayload(
            personal_json='{"x": 1}',
            experience_json='{"y": 2}',
            lang="fr",
            theme="modern",
        )
    err = str(exc_info.value)
    assert "lang" in err.lower()
    assert "de" in err or "en" in err
