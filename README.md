# LebGen

[![CI](https://github.com/franpandol/lebenslauf-generator/actions/workflows/ci.yml/badge.svg)](https://github.com/franpandol/lebenslauf-generator/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Python 3.12+](https://img.shields.io/badge/python-3.12%2B-blue.svg)](https://www.python.org/downloads/)

**LebGen** (*Lebenslauf generator*) turns structured JSON into polished CV / résumé PDFs. The Python package name and CLI are **`lebgen`**; the GitHub repository is [**lebenslauf-generator**](https://github.com/franpandol/lebenslauf-generator).

The project ships with:

- a CLI (`lebgen`) for local and CI workflows
- a static Pyodide web UI under `web/` with live preview and Print / Save as PDF in the browser

## Features

- Type-safe data validation with Pydantic v2
- Internationalization: English (`en`), Spanish (`es`), and German (`de`) for CV labels and dates
- Modern print-ready template with clean typography
- Live preview in the browser via Pyodide (Python + Jinja2 + Pydantic)
- Linting and tests via Ruff + pytest

## Quick Start

### 1) Install dependencies

```bash
uv sync --all-extras
```

### 2) Generate a CV with the CLI

```bash
uv run lebgen build \
  --personal data/personal.sample.json \
  --experience data/experience.sample.json \
  --lang en \
  --out dist/CV_Sample.pdf
```

### 3) Run the Pyodide web UI

Build the package wheel, copy it for the static app, and serve `web/` over HTTP (required so the browser can load the wheel):

```bash
uv run lebgen build-web
cd web && python -m http.server 8765
```

Open `http://127.0.0.1:8765`. Use **Print / Save as PDF** for a PDF (browser-dependent layout). For WeasyPrint-identical PDFs, use the CLI above.

The editor chrome supports **English, Spanish, or German** (interface language selector in the header; choice is saved in `localStorage` as `lebgen-ui-lang`). That is separate from **CV labels language** (`en` / `es` / `de` in the form), which controls section titles and dates inside the rendered CV.

## Data Format

`personal.json`:

```json
{
  "full_name": "Jane Doe",
  "title": "Senior Backend Engineer",
  "summary": "Backend engineer focused on scalable APIs.",
  "contact": {
    "email": "jane.doe@example.com",
    "phone": "+1 555 010 2345",
    "location": "Austin, TX, USA",
    "website": "https://janedoe.dev",
    "socials": [
      { "platform": "Github", "url": "https://github.com/janedoe" }
    ]
  }
}
```

`experience.json`:

```json
{
  "experiences": [
    {
      "role": "Senior Backend Engineer",
      "company": "Acme Cloud",
      "start": "2022-01-01",
      "current": true,
      "achievements": ["Built API platform"],
      "tech": ["Python", "FastAPI"]
    }
  ],
  "education": [],
  "skills": {
    "languages": ["Python"],
    "frameworks": ["FastAPI"]
  }
}
```

See complete examples in:

- `data/personal.sample.json`
- `data/experience.sample.json`

## Commands

```bash
uv run pytest
uv run ruff check .
uv run ruff format .
```

## Contributing

Contributions are welcome. See `CONTRIBUTING.md` and `CODE_OF_CONDUCT.md`.

## Security and Privacy

Do not commit personal CV data. Keep your own files local (for example `data/personal.json`, `data/experience.json`).

## License

MIT. See `LICENSE`.
