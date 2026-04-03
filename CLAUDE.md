# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**LebGen** is the product name; the installable Python package and CLI are **`lebgen`** (under `src/lebgen/`). The GitHub repository is **lebenslauf-generator**.

LebGen is a professional CV/Resume PDF generator built with Python 3.12 and uv.
It converts structured JSON into PDF resumes and includes:
- A CLI (`lebgen`)
- A static Pyodide web UI under `web/` (in-browser preview; Print / Save as PDF)
- Internationalization for CV output: English, Spanish, and German (`--lang` / web “Language for generated CV”)
- A modern template theme (`modern`)

## Development Commands

### Setup
```bash
# Install all dependencies (including dev dependencies)
uv sync --all-extras

# Install pre-commit hooks
uv run pre-commit install
```

### Running the Application
```bash
# Generate a CV from sample data
uv run lebgen build \
  --personal data/personal.sample.json \
  --experience data/experience.sample.json \
  --lang es \
  --out dist/CV_Sample.pdf

# View all CLI options
uv run lebgen build --help

# Generate with debug HTML output (useful for troubleshooting styling)
uv run lebgen build \
  --personal data/personal.sample.json \
  --experience data/experience.sample.json \
  --lang es \
  --out dist/output.pdf \
  --debug-html dist/debug.html

# Build wheel and sync for the Pyodide UI, then serve the static site
uv run lebgen build-web
cd web && python -m http.server 8765
# Open http://127.0.0.1:8765 (HTTP is required so the wheel can load)
```

### Testing and Quality
```bash
# Run tests with coverage report
uv run pytest

# Run tests for a specific module
uv run pytest tests/test_models.py

# Run a specific test
uv run pytest tests/test_models.py::test_personal_validation -v

# Lint and check code
uv run ruff check .

# Format code
uv run ruff format .

# Run pre-commit hooks manually
uv run pre-commit run --all-files
```

## Architecture

### Core Data Flow
1. **Input**: Two JSON files (`personal.json`, `experience.json`)
2. **Validation**: Pydantic v2 models validate and type-check all data
3. **Rendering**: Jinja2 templates generate HTML with theme-specific styling
4. **Output**: WeasyPrint converts HTML+CSS to professional PDF

### Module Structure

- **`models.py`**: Pydantic models defining the data schema
  - `Personal`: Name, title, summary, contact info
  - `Experience`: Work history, education, projects, skills
  - All dates are `datetime.date` objects for type safety
  - Nested models: `Contact`, `SocialLink`, `ExperienceItem`, `EducationItem`, `ProjectItem`, `Skills`

- **`loader.py`**: JSON loading and validation
  - `load_personal()` and `load_experience()` functions
  - Raises `CVDataError` with detailed field-level validation errors
  - Handles JSON parsing and Pydantic validation errors gracefully

- **`i18n.py`**: Internationalization
  - Type-safe language literals: `Language = Literal["en", "es", "de"]`; `CV_OUTPUT_LANG_CODES` for validation
  - `t(lang, key)`: Get single translation
  - `get_all_translations(lang)`: Get all translations for a language
  - Translation keys cover section headers, skill categories, and field labels

- **`theming.py`**: Theme resolution
  - `get_templates_dir()`: Path to packaged Jinja templates and styles
  - `get_styles()`: List of CSS paths (`base.css` + `modern.css`)

- **`renderer.py`**: HTML and PDF generation
  - `render_html()`: Jinja2 rendering with custom date formatting filter
  - `render_pdf()` / `render_pdf_bytes()`: WeasyPrint (imported lazily inside these functions for CLI/Pyodide split)
  - Styles are embedded inline in HTML (no external CSS files in PDF)
  - Custom `format_date` filter handles localized date formatting and "Present"/"Presente"

- **`browser_api.py`**: Pyodide entry point
  - `render_cv_preview()`: Validates form JSON and returns HTML or error text for the static UI

- **`web/`** (package): `schemas.py` with `WebFormPayload` for shared validation

- **`web/`** (repo root): Static Pyodide app (`index.html`, `static/`, `wheels/*.whl` + `wheels/manifest.json` after `uv run lebgen build-web` or `scripts/sync_pyodide_wheel.py`). **Rebuild the wheel after changing Python code** (e.g. `Language` / `WebFormPayload` / renderer); otherwise the UI can show validation errors for newer options such as `lang=de`. UI copy is translated in `static/js/app.js` (`UI_STRINGS`); interface language uses `#ui-lang` and persists as `localStorage` key `lebgen-ui-lang` (default follows `navigator.language` for Spanish or German).

- **`cli.py`**: Typer-based CLI with rich console output
  - Single `build` command with required and optional parameters
  - Progress indicators and styled output via `rich` library
  - Custom error handling for each exception type (`CVDataError`, `RenderError`)

### Template System

- **Theme Templates**: `templates/themes/modern.html.j2`
- **Styles**: `templates/styles/base.css` + `templates/styles/modern.css`
- Templates receive: `personal`, `experience`, `t` (translations dict), `lang`, `styles`
- Custom Jinja2 filter: `format_date` for localized date rendering

### Data Validation

The project uses strict Pydantic v2 validation with:
- Type hints everywhere (no Any types)
- URL validation via `HttpUrl`
- Date parsing from ISO format strings
- Literal types for enums (platforms, languages, themes)
- Detailed validation error messages showing field paths

### Data Files and Privacy

- Keep personal CV data untracked (`data/personal.json`, `data/experience.json`).
- Use `data/personal.sample.json` and `data/experience.sample.json` for examples and docs.

## Key Conventions

- **Python Version**: 3.12+ (uses modern type syntax like `str | None`)
- **Type Hints**: Strict typing with no `Any` types; all functions have return type annotations
- **Docstrings**: Google-style docstrings with Args, Returns, Raises sections
- **Linting**: Ruff with strict rules (F, E, W, I, UP, B, C4, PTH, SIM, RUF)
- **Testing**: pytest with coverage reporting (threshold configured in pyproject.toml)
- **Error Handling**: Custom exceptions (`CVDataError`, `ThemeError`, `RenderError`) for domain-specific errors

## WeasyPrint Dependencies

WeasyPrint requires system-level dependencies:
- **macOS**: GTK, Cairo, Pango (typically via Homebrew)
- **Linux**: Various cairo/pango development packages
- If PDF generation fails, check WeasyPrint system dependencies first

## Extending the Project

### Adding a New Theme
1. Create `src/lebgen/templates/themes/{theme_name}.html.j2`
2. Create `src/lebgen/templates/styles/{theme_name}.css`
3. Update `Theme` literal type in `theming.py`
4. Follow existing CSS patterns: use CSS variables, page-break controls, print-friendly styles

### Adding a New Language
1. Add language code to `Language` literal in `i18n.py`
2. Add translation dictionary to `_TRANSLATIONS`
3. Update date formatting in `renderer.py` `_format_date()` if needed

### Adding New Data Fields
1. Update Pydantic models in `models.py`
2. Update sample JSON files in `data/`
3. Update templates to render new fields
4. Add translations for new field labels if needed
5. Update tests to cover new fields
