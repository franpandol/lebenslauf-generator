"""Tests for HTML and PDF rendering."""

import subprocess
import sys
from datetime import date
from pathlib import Path

import pytest

from lebgen.models import Contact, Experience, ExperienceItem, Personal, Skills
from lebgen.renderer import RenderError, render_html, render_pdf, render_pdf_bytes


def test_weasyprint_lazy_import():
    """WeasyPrint is not loaded until PDF APIs run (isolated interpreter)."""
    script = """
import sys
from lebgen.models import Contact, Experience, Personal, Skills
from lebgen.renderer import render_html

assert "weasyprint" not in sys.modules
personal = Personal(full_name="A", contact=Contact(email="a@b.co"))
experience = Experience(skills=Skills())
render_html(personal, experience, "en")
assert "weasyprint" not in sys.modules
"""
    proc = subprocess.run(
        [sys.executable, "-c", script],
        check=False,
        capture_output=True,
        text=True,
    )
    assert proc.returncode == 0, proc.stdout + proc.stderr


@pytest.fixture
def sample_personal():
    """Create sample personal data."""
    return Personal(
        full_name="John Doe",
        title="Senior Engineer",
        summary="Experienced software engineer",
        contact=Contact(
            email="john@example.com",
            phone="+1234567890",
            location="City, Country",
        ),
    )


@pytest.fixture
def sample_experience():
    """Create sample experience data."""
    return Experience(
        experiences=[
            ExperienceItem(
                role="Senior Engineer",
                company="Acme Corp",
                start=date(2020, 1, 1),
                current=True,
                achievements=["Built cool stuff", "Led team"],
                tech=["Python", "Django"],
            )
        ],
        skills=Skills(
            languages=["Python", "JavaScript"],
            frameworks=["Django", "React"],
        ),
    )


def test_render_html_es(sample_personal, sample_experience):
    """Test HTML rendering in Spanish."""
    html = render_html(sample_personal, sample_experience, "es")

    assert "John Doe" in html
    assert "Senior Engineer" in html
    assert "Experiencia" in html  # Spanish
    assert "Acme Corp" in html
    assert "<!DOCTYPE html>" in html
    assert "<html" in html


def test_render_html_en(sample_personal, sample_experience):
    """Test HTML rendering in English."""
    html = render_html(sample_personal, sample_experience, "en")

    assert "John Doe" in html
    assert "Experience" in html  # English
    assert "Acme Corp" in html
    assert 'class="modern"' in html


def test_render_html_de(sample_personal, sample_experience):
    """Test HTML rendering in German (section labels and current role)."""
    html = render_html(sample_personal, sample_experience, "de")

    assert "John Doe" in html
    assert "Berufserfahrung" in html
    assert "Aktuell" in html
    assert "Acme Corp" in html


def test_render_html_de_german_month_abbreviations(sample_personal):
    """German date formatting uses locale-specific month abbreviations."""
    experience = Experience(
        experiences=[
            ExperienceItem(
                role="Engineer",
                company="Acme",
                start=date(2020, 3, 1),
                end=date(2021, 5, 1),
                current=False,
                achievements=[],
                tech=[],
            )
        ],
        skills=Skills(),
    )
    html = render_html(sample_personal, experience, "de")

    assert "Mär 2020" in html
    assert "Mai 2021" in html


def test_render_html_includes_css(sample_personal, sample_experience):
    """Test that rendered HTML includes CSS styles."""
    html = render_html(sample_personal, sample_experience, "es")

    assert "<style>" in html
    # Should include base styles
    assert "font-family" in html.lower()


def test_render_html_formats_dates(sample_personal, sample_experience):
    """Test that dates are formatted correctly."""
    html = render_html(sample_personal, sample_experience, "es")

    # Should contain formatted date
    assert "Ene 2020" in html or "2020" in html


def test_render_html_current_role(sample_personal, sample_experience):
    """Test that current role shows 'Present'."""
    html = render_html(sample_personal, sample_experience, "es")

    assert "Presente" in html


def test_render_html_achievements_section(sample_personal, sample_experience):
    """Test that achievements are rendered."""
    html = render_html(sample_personal, sample_experience, "es")

    assert "Built cool stuff" in html


def test_render_pdf_creates_file(sample_personal, sample_experience, tmp_path):
    """Test that PDF file is created."""
    html = render_html(sample_personal, sample_experience, "es")
    pdf_path = tmp_path / "output.pdf"

    render_pdf(html, pdf_path)

    assert pdf_path.exists()
    assert pdf_path.stat().st_size > 0


def test_render_pdf_creates_directory(sample_personal, sample_experience, tmp_path):
    """Test that PDF rendering creates output directory if needed."""
    html = render_html(sample_personal, sample_experience, "es")
    pdf_path = tmp_path / "subdir" / "output.pdf"

    render_pdf(html, pdf_path)

    assert pdf_path.exists()
    assert pdf_path.parent.exists()


def test_render_pdf_with_path_object(sample_personal, sample_experience, tmp_path):
    """Test PDF rendering with Path object."""
    html = render_html(sample_personal, sample_experience, "es")
    pdf_path = Path(tmp_path) / "output.pdf"

    render_pdf(html, pdf_path)

    assert pdf_path.exists()


def test_render_pdf_with_string_path(sample_personal, sample_experience, tmp_path):
    """Test PDF rendering with string path."""
    html = render_html(sample_personal, sample_experience, "es")
    pdf_path = str(tmp_path / "output.pdf")

    render_pdf(html, pdf_path)

    assert Path(pdf_path).exists()


def test_render_pdf_bytes_returns_content(sample_personal, sample_experience):
    """Test PDF bytes generation for web responses."""
    html = render_html(sample_personal, sample_experience, "en")

    pdf_bytes = render_pdf_bytes(html)

    assert isinstance(pdf_bytes, bytes)
    assert len(pdf_bytes) > 0


def test_render_pdf_bytes_raises_render_error(monkeypatch):
    """Test PDF bytes conversion error handling."""

    def _raise_pdf_error(*args, **kwargs):
        raise RuntimeError("boom")

    import weasyprint

    monkeypatch.setattr(weasyprint.HTML, "write_pdf", _raise_pdf_error)

    with pytest.raises(RenderError):
        render_pdf_bytes("<html></html>")
