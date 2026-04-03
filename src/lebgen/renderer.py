"""HTML and PDF rendering using Jinja2 and WeasyPrint."""

from datetime import date
from pathlib import Path

from jinja2 import Environment, FileSystemLoader

from lebgen.i18n import Language, get_all_translations
from lebgen.models import Experience, Personal
from lebgen.theming import get_styles, get_templates_dir


class RenderError(Exception):
    """Custom exception for rendering errors."""


def _format_date(d: date | None, lang: Language) -> str:
    """Format a date for display.

    Args:
        d: Date to format, or None
        lang: Language for formatting

    Returns:
        Formatted date string or the localized "present" equivalent
    """
    if d is None:
        if lang == "en":
            return "Present"
        if lang == "de":
            return "Aktuell"
        return "Presente"

    months_es = [
        "Ene",
        "Feb",
        "Mar",
        "Abr",
        "May",
        "Jun",
        "Jul",
        "Ago",
        "Sep",
        "Oct",
        "Nov",
        "Dic",
    ]
    months_en = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
    ]
    months_de = [
        "Jan",
        "Feb",
        "Mär",
        "Apr",
        "Mai",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Okt",
        "Nov",
        "Dez",
    ]

    if lang == "en":
        months = months_en
    elif lang == "de":
        months = months_de
    else:
        months = months_es
    return f"{months[d.month - 1]} {d.year}"


def render_html(
    personal: Personal,
    experience: Experience,
    lang: Language,
) -> str:
    """Render CV data to HTML using Jinja2 templates.

    Args:
        personal: Personal information
        experience: Experience data (work, education, projects, skills)
        lang: Language for labels (en, es, de)

    Returns:
        Rendered HTML string

    Raises:
        RenderError: If template rendering fails
    """
    try:
        # Set up Jinja2 environment
        templates_dir = get_templates_dir()
        env = Environment(
            loader=FileSystemLoader(templates_dir),
            autoescape=True,
            trim_blocks=True,
            lstrip_blocks=True,
        )

        # Add custom filters
        env.filters["format_date"] = lambda d: _format_date(d, lang)

        # Get template
        template_path = templates_dir / "themes" / "modern.html.j2"
        template_rel_path = template_path.relative_to(templates_dir)
        template = env.get_template(str(template_rel_path))

        # Get translations
        translations = get_all_translations(lang)

        # Load CSS content
        css_files = get_styles()
        styles = []
        for css_file in css_files:
            with css_file.open("r", encoding="utf-8") as f:
                styles.append(f.read())

        # Render template
        html = template.render(
            personal=personal,
            experience=experience,
            t=translations,
            lang=lang,
            styles="\n".join(styles),
        )

        return html

    except Exception as e:
        raise RenderError(f"Failed to render HTML: {e}") from e


def render_pdf(html: str, out_path: str | Path) -> None:
    """Convert HTML to PDF using WeasyPrint.

    Args:
        html: HTML string to convert
        out_path: Output PDF file path

    Raises:
        RenderError: If PDF generation fails
    """
    out_path = Path(out_path)

    # Ensure output directory exists
    out_path.parent.mkdir(parents=True, exist_ok=True)

    try:
        from weasyprint import HTML

        HTML(string=html).write_pdf(out_path)
    except Exception as e:
        raise RenderError(f"Failed to generate PDF: {e}") from e


def render_pdf_bytes(html: str) -> bytes:
    """Convert HTML to PDF bytes.

    Args:
        html: HTML string to convert

    Returns:
        PDF file contents as bytes

    Raises:
        RenderError: If PDF generation fails
    """
    try:
        from weasyprint import HTML

        return HTML(string=html).write_pdf()
    except Exception as e:
        raise RenderError(f"Failed to generate PDF bytes: {e}") from e
