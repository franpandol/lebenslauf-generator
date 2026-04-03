"""JSON data loading and validation."""

import json
from pathlib import Path

from pydantic import ValidationError

from lebgen.models import CvDocument, Experience, Personal


class CVDataError(Exception):
    """Custom exception for CV data loading/validation errors."""


def load_personal(path: str | Path) -> Personal:
    """Load and validate personal information from JSON file.

    Args:
        path: Path to the personal.json file

    Returns:
        Validated Personal model instance

    Raises:
        CVDataError: If file cannot be read or data is invalid
    """
    path = Path(path)

    if not path.exists():
        raise CVDataError(f"Personal data file not found: {path}")

    try:
        with path.open("r", encoding="utf-8") as f:
            data = json.load(f)
    except json.JSONDecodeError as e:
        raise CVDataError(f"Invalid JSON in {path.name}: {e}") from e
    except OSError as e:
        raise CVDataError(f"Cannot read {path.name}: {e}") from e

    try:
        return Personal(**data)
    except ValidationError as e:
        error_messages = []
        for error in e.errors():
            field = " → ".join(str(loc) for loc in error["loc"])
            msg = error["msg"]
            error_messages.append(f"  • {field}: {msg}")

        raise CVDataError(f"Validation errors in {path.name}:\n" + "\n".join(error_messages)) from e


def load_experience(path: str | Path) -> Experience:
    """Load and validate experience data from JSON file.

    Args:
        path: Path to the experience.json file

    Returns:
        Validated Experience model instance

    Raises:
        CVDataError: If file cannot be read or data is invalid
    """
    path = Path(path)

    if not path.exists():
        raise CVDataError(f"Experience data file not found: {path}")

    try:
        with path.open("r", encoding="utf-8") as f:
            data = json.load(f)
    except json.JSONDecodeError as e:
        raise CVDataError(f"Invalid JSON in {path.name}: {e}") from e
    except OSError as e:
        raise CVDataError(f"Cannot read {path.name}: {e}") from e

    try:
        return Experience(**data)
    except ValidationError as e:
        error_messages = []
        for error in e.errors():
            field = " → ".join(str(loc) for loc in error["loc"])
            msg = error["msg"]
            error_messages.append(f"  • {field}: {msg}")

        raise CVDataError(f"Validation errors in {path.name}:\n" + "\n".join(error_messages)) from e


def load_cv_document(path: str | Path) -> tuple[Personal, Experience]:
    """Load a single CV JSON file into personal profile and experience aggregate.

    The file must validate as :class:`CvDocument` (top-level ``personal``, ``experiences``,
    ``education``, ``skills``).

    Args:
        path: Path to the combined CV JSON file.

    Returns:
        ``Personal`` and ``Experience`` instances for rendering.

    Raises:
        CVDataError: If the file is missing, invalid JSON, or fails validation.
    """
    path = Path(path)

    if not path.exists():
        raise CVDataError(f"CV data file not found: {path}")

    try:
        with path.open("r", encoding="utf-8") as f:
            data = json.load(f)
    except json.JSONDecodeError as e:
        raise CVDataError(f"Invalid JSON in {path.name}: {e}") from e
    except OSError as e:
        raise CVDataError(f"Cannot read {path.name}: {e}") from e

    try:
        document = CvDocument.model_validate(data)
    except ValidationError as e:
        error_messages = []
        for error in e.errors():
            field = " → ".join(str(loc) for loc in error["loc"])
            msg = error["msg"]
            error_messages.append(f"  • {field}: {msg}")

        raise CVDataError(f"Validation errors in {path.name}:\n" + "\n".join(error_messages)) from e

    return document.personal, document.to_experience()
