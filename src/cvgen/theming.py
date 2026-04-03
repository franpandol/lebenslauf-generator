"""Template and style management."""

from pathlib import Path


def get_templates_dir() -> Path:
    """Get the templates directory path.

    Returns:
        Path to the templates directory
    """
    return Path(__file__).parent / "templates"


def get_styles() -> list[Path]:
    """Get the CSS style files.

    Returns:
        List of CSS file paths (base.css + modern.css)
    """
    templates_dir = get_templates_dir()
    styles_dir = templates_dir / "styles"

    base_css = styles_dir / "base.css"
    modern_css = styles_dir / "modern.css"

    return [base_css, modern_css]
