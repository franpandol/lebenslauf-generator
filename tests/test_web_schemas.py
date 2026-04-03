"""Tests for web form schemas."""

import pytest
from pydantic import ValidationError

from lebgen.web.schemas import WebFormPayload

_MIN_CV = (
    '{"personal":{"full_name":"A","contact":{"email":"a@b.co"}},'
    '"experiences":[],"education":[],"skills":{}}'
)


def test_web_form_payload_accepts_german_lang() -> None:
    p = WebFormPayload(
        cv_json=_MIN_CV,
        lang="de",
        theme="modern",
    )
    assert p.lang == "de"


def test_web_form_payload_rejects_unknown_lang() -> None:
    with pytest.raises(ValidationError) as exc_info:
        WebFormPayload(
            cv_json=_MIN_CV,
            lang="fr",
            theme="modern",
        )
    err = str(exc_info.value)
    assert "lang" in err.lower()
    assert "de" in err or "en" in err


def test_web_form_payload_rejects_nested_experience_key() -> None:
    raw = (
        '{"personal":{"full_name":"A","contact":{"email":"a@b.co"}},'
        '"experience":{"experiences":[],"education":[],"skills":{}}}'
    )
    p = WebFormPayload(cv_json=raw, lang="en", theme="modern")
    with pytest.raises(ValueError, match="Validation error"):
        p.parse_models()
