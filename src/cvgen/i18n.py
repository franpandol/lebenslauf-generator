"""Internationalization support for CV labels and text."""

from typing import Literal

# Type alias for supported languages
Language = Literal["es", "en"]

# Translation dictionaries
_TRANSLATIONS: dict[str, dict[str, str]] = {
    "es": {
        # Section headers
        "experience": "Experiencia",
        "education": "Educación",
        "projects": "Proyectos",
        "skills": "Habilidades",
        "contact": "Contacto",
        # Skill categories
        "languages": "Lenguajes",
        "frameworks": "Frameworks",
        "databases": "Bases de Datos",
        "cloud": "Cloud & Infraestructura",
        "tools": "Herramientas",
        "soft_skills": "Habilidades Blandas",
        # Experience fields
        "technologies": "Tecnologías",
        "achievements": "Logros",
        "highlights": "Destacados",
        "location": "Ubicación",
        # Date formatting
        "present": "Presente",
        "current": "Actual",
        # Project fields
        "repository": "Repositorio",
        "demo": "Demo",
        "website": "Sitio Web",
        # Contact fields
        "email": "Email",
        "phone": "Teléfono",
    },
    "en": {
        # Section headers
        "experience": "Experience",
        "education": "Education",
        "projects": "Projects",
        "skills": "Skills",
        "contact": "Contact",
        # Skill categories
        "languages": "Languages",
        "frameworks": "Frameworks",
        "databases": "Databases",
        "cloud": "Cloud & Infrastructure",
        "tools": "Tools",
        "soft_skills": "Soft Skills",
        # Experience fields
        "technologies": "Technologies",
        "achievements": "Achievements",
        "highlights": "Highlights",
        "location": "Location",
        # Date formatting
        "present": "Present",
        "current": "Current",
        # Project fields
        "repository": "Repository",
        "demo": "Demo",
        "website": "Website",
        # Contact fields
        "email": "Email",
        "phone": "Phone",
    },
}


def t(lang: Language, key: str) -> str:
    """Translate a key to the specified language.

    Args:
        lang: Target language code (es, en)
        key: Translation key

    Returns:
        Translated string, or the key itself if translation not found

    Examples:
        >>> t("es", "experience")
        'Experiencia'
        >>> t("en", "experience")
        'Experience'
    """
    return _TRANSLATIONS.get(lang, {}).get(key, key)


def get_all_translations(lang: Language) -> dict[str, str]:
    """Get all translations for a language.

    Args:
        lang: Target language code

    Returns:
        Dictionary of all translations for the language

    Examples:
        >>> translations = get_all_translations("es")
        >>> translations["experience"]
        'Experiencia'
    """
    return _TRANSLATIONS.get(lang, {})
