"""Tests for Pydantic models."""

from datetime import date

import pytest
from pydantic import ValidationError

from lebgen.models import (
    Contact,
    CvDocument,
    EducationItem,
    Experience,
    ExperienceItem,
    Personal,
    ProjectItem,
    Skills,
    SocialLink,
)


def test_social_link_valid():
    """Test valid social link creation."""
    link = SocialLink(platform="Github", url="https://github.com/user")
    assert link.platform == "Github"
    # URL may or may not have trailing slash depending on Pydantic version
    assert "https://github.com/user" in str(link.url)


def test_social_link_invalid_platform():
    """Test that invalid platform raises validation error."""
    with pytest.raises(ValidationError):
        SocialLink(platform="invalid", url="https://example.com")


def test_contact_minimal():
    """Test contact with only email (minimal required)."""
    contact = Contact(email="test@example.com")
    assert contact.email == "test@example.com"
    assert contact.phone is None
    assert contact.socials == []


def test_contact_full():
    """Test contact with all fields."""
    contact = Contact(
        email="test@example.com",
        phone="+1234567890",
        location="City, Country",
        website="https://example.com",
        socials=[SocialLink(platform="Github", url="https://github.com/user")],
    )
    assert contact.email == "test@example.com"
    assert contact.phone == "+1234567890"
    assert len(contact.socials) == 1


def test_personal_minimal():
    """Test personal info with minimal fields."""
    personal = Personal(
        full_name="John Doe",
        contact=Contact(email="john@example.com"),
    )
    assert personal.full_name == "John Doe"
    assert personal.title is None
    assert personal.summary is None


def test_personal_full():
    """Test personal info with all fields."""
    personal = Personal(
        full_name="John Doe",
        title="Senior Engineer",
        summary="Experienced engineer",
        contact=Contact(email="john@example.com"),
    )
    assert personal.full_name == "John Doe"
    assert personal.title == "Senior Engineer"
    assert personal.summary == "Experienced engineer"


def test_experience_item_current():
    """Test experience item marked as current."""
    exp = ExperienceItem(
        role="Engineer",
        company="Acme Corp",
        start=date(2023, 1, 1),
        current=True,
    )
    assert exp.current is True
    assert exp.end is None


def test_experience_item_with_end_date():
    """Test experience item with end date."""
    exp = ExperienceItem(
        role="Engineer",
        company="Acme Corp",
        start=date(2021, 1, 1),
        end=date(2023, 12, 31),
    )
    assert exp.current is False
    assert exp.end == date(2023, 12, 31)


def test_education_item_minimal():
    """Test education with minimal fields."""
    edu = EducationItem(
        degree="BSc Computer Science",
        institution="University",
    )
    assert edu.degree == "BSc Computer Science"
    assert edu.start is None
    assert edu.end is None


def test_project_item():
    """Test project item."""
    project = ProjectItem(
        name="My Project",
        description="A cool project",
        repo="https://github.com/example/my-project",
        link="https://my-project.example.com",
    )
    assert project.name == "My Project"
    assert "github.com/example/my-project" in str(project.repo)
    assert "my-project.example.com" in str(project.link)


def test_skills_default():
    """Test skills with defaults."""
    skills = Skills()
    assert skills.languages == []
    assert skills.frameworks == []
    assert skills.tools == []


def test_skills_populated():
    """Test skills with data."""
    skills = Skills(
        languages=["Python", "Go"],
        frameworks=["Django", "FastAPI"],
        databases=["PostgreSQL"],
    )
    assert len(skills.languages) == 2
    assert len(skills.frameworks) == 2
    assert len(skills.databases) == 1


def test_experience_model():
    """Test complete experience model."""
    exp = Experience(
        experiences=[
            ExperienceItem(
                role="Engineer",
                company="Acme",
                start=date(2020, 1, 1),
                current=True,
            )
        ],
        education=[EducationItem(degree="BSc", institution="University")],
        skills=Skills(languages=["Python"]),
    )
    assert len(exp.experiences) == 1
    assert len(exp.education) == 1
    assert len(exp.skills.languages) == 1


def test_cv_document_flat_sections():
    """CvDocument uses top-level experiences, education, skills."""
    doc = CvDocument(
        personal=Personal(full_name="N", contact=Contact(email="n@x.co")),
        experiences=[
            ExperienceItem(role="Dev", company="Co", start=date(2021, 1, 1), current=True),
        ],
        education=[EducationItem(degree="BSc", institution="Uni")],
        skills=Skills(languages=["Python"]),
    )
    agg = doc.to_experience()
    assert len(agg.experiences) == 1
    assert len(agg.education) == 1
    assert agg.skills.languages == ["Python"]


def test_cv_document_forbids_nested_experience_key():
    """Nested ``experience`` object is not accepted; use top-level sections."""
    raw = {
        "personal": {"full_name": "N", "contact": {"email": "n@x.co"}},
        "experience": {
            "experiences": [
                {"role": "Dev", "company": "Co", "start": "2020-01-01", "current": True},
            ],
            "education": [],
            "skills": {},
        },
    }
    with pytest.raises(ValidationError):
        CvDocument.model_validate(raw)
