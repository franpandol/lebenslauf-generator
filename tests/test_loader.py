"""Tests for JSON data loading."""

import json
from pathlib import Path

import pytest

from lebgen.loader import CVDataError, load_cv_document, load_experience, load_personal


@pytest.fixture
def tmp_personal_json(tmp_path):
    """Create a temporary personal.json file."""
    data = {
        "full_name": "Test User",
        "title": "Engineer",
        "contact": {
            "email": "test@example.com",
            "phone": "+1234567890",
        },
    }
    file_path = tmp_path / "personal.json"
    file_path.write_text(json.dumps(data), encoding="utf-8")
    return file_path


@pytest.fixture
def tmp_experience_json(tmp_path):
    """Create a temporary experience.json file."""
    data = {
        "experiences": [
            {
                "role": "Engineer",
                "company": "Acme",
                "start": "2020-01-01",
                "current": True,
            }
        ],
        "education": [],
        "projects": [],
        "skills": {
            "languages": ["Python"],
        },
    }
    file_path = tmp_path / "experience.json"
    file_path.write_text(json.dumps(data), encoding="utf-8")
    return file_path


def test_load_personal_success(tmp_personal_json):
    """Test successful loading of personal data."""
    personal = load_personal(tmp_personal_json)
    assert personal.full_name == "Test User"
    assert personal.title == "Engineer"
    assert personal.contact.email == "test@example.com"


def test_load_personal_file_not_found():
    """Test error when personal file doesn't exist."""
    with pytest.raises(CVDataError, match="not found"):
        load_personal("nonexistent.json")


def test_load_personal_invalid_json(tmp_path):
    """Test error when personal file has invalid JSON."""
    invalid_file = tmp_path / "invalid.json"
    invalid_file.write_text("{ invalid json }", encoding="utf-8")

    with pytest.raises(CVDataError, match="Invalid JSON"):
        load_personal(invalid_file)


def test_load_personal_validation_error(tmp_path):
    """Test error when personal data fails validation."""
    invalid_data = tmp_path / "invalid_data.json"
    invalid_data.write_text(json.dumps({"full_name": "Test"}), encoding="utf-8")

    # Missing required 'contact' field
    with pytest.raises(CVDataError, match="Validation errors"):
        load_personal(invalid_data)


def test_load_experience_success(tmp_experience_json):
    """Test successful loading of experience data."""
    experience = load_experience(tmp_experience_json)
    assert len(experience.experiences) == 1
    assert experience.experiences[0].role == "Engineer"
    assert experience.experiences[0].company == "Acme"


def test_load_experience_file_not_found():
    """Test error when experience file doesn't exist."""
    with pytest.raises(CVDataError, match="not found"):
        load_experience("nonexistent.json")


def test_load_experience_invalid_json(tmp_path):
    """Test error when experience file has invalid JSON."""
    invalid_file = tmp_path / "invalid.json"
    invalid_file.write_text("not json", encoding="utf-8")

    with pytest.raises(CVDataError, match="Invalid JSON"):
        load_experience(invalid_file)


def test_load_experience_empty_valid(tmp_path):
    """Test loading experience with empty arrays (valid)."""
    empty_exp = tmp_path / "empty.json"
    empty_exp.write_text(
        json.dumps(
            {
                "experiences": [],
                "education": [],
                "projects": [],
                "skills": {},
            }
        ),
        encoding="utf-8",
    )

    experience = load_experience(empty_exp)
    assert len(experience.experiences) == 0
    assert len(experience.education) == 0


def test_load_personal_as_path_object(tmp_personal_json):
    """Test that Path objects work as input."""
    personal = load_personal(Path(tmp_personal_json))
    assert personal.full_name == "Test User"


def test_load_experience_as_string(tmp_experience_json):
    """Test that string paths work as input."""
    experience = load_experience(str(tmp_experience_json))
    assert len(experience.experiences) == 1


def test_load_cv_document_flat(tmp_path):
    """Single-file CV with top-level sections."""
    p = tmp_path / "cv.json"
    p.write_text(
        '{"personal":{"full_name":"U","contact":{"email":"u@x.co"}},'
        '"experiences":[],"education":[],"skills":{}}',
        encoding="utf-8",
    )
    personal, experience = load_cv_document(p)
    assert personal.full_name == "U"
    assert experience.experiences == []


def test_load_cv_document_rejects_nested_experience(tmp_path):
    """Nested experience key is not accepted."""
    p = tmp_path / "cv.json"
    p.write_text(
        '{"personal":{"full_name":"U","contact":{"email":"u@x.co"}},'
        '"experience":{"experiences":[],"education":[],"skills":{}}}',
        encoding="utf-8",
    )
    with pytest.raises(CVDataError, match="Validation errors"):
        load_cv_document(p)
