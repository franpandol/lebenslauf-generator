# Contributing to LebGen

Thanks for your interest in contributing.

## Development Setup

1. Fork and clone the repository.
2. Install dependencies:

```bash
uv sync --all-extras
```

3. Install pre-commit hooks:

```bash
uv run pre-commit install
```

## Run Quality Checks

```bash
uv run ruff check .
uv run ruff format .
uv run pytest
```

## Run the Project

CLI:

```bash
uv run lebgen build \
  --personal data/personal.sample.json \
  --experience data/experience.sample.json \
  --lang en \
  --out dist/CV_Sample.pdf
```

Pyodide web UI:

```bash
uv run lebgen build-web
cd web && python -m http.server 8765
```

## Pull Request Guidelines

- Keep changes focused and small.
- Add or update tests for behavior changes.
- Update `README.md` if your changes affect usage.
- Ensure lint and tests pass before opening a PR.

## Adding Features

- **New theme**: add template and CSS under `src/lebgen/templates/`, then wire it in theming/renderer.
- **New language**: add translations in `src/lebgen/i18n.py`.
- **Data model changes**: update models, loaders, templates, and tests together.
