"""Command-line interface for LebGen."""

import shutil
import subprocess
from pathlib import Path

import typer
from rich.console import Console
from rich.panel import Panel

from lebgen.i18n import Language
from lebgen.loader import CVDataError, load_cv_document, load_experience, load_personal
from lebgen.pyodide_wheel import NoWheelError, sync_wheel_to_web
from lebgen.renderer import RenderError, render_html, render_pdf

app = typer.Typer(
    name="lebgen",
    help="LebGen — Lebenslauf/CV PDF generator (JSON, themes, en/es/de)",
    add_completion=False,
)
console = Console()


@app.command()
def build(
    personal: Path | None = typer.Option(
        None,
        "--personal",
        "-p",
        help="Path to personal.json (use with --experience, or use --data instead)",
        exists=True,
        file_okay=True,
        dir_okay=False,
        readable=True,
    ),
    experience: Path | None = typer.Option(
        None,
        "--experience",
        "-e",
        help="Path to experience.json (use with --personal, or use --data instead)",
        exists=True,
        file_okay=True,
        dir_okay=False,
        readable=True,
    ),
    data: Path | None = typer.Option(
        None,
        "--data",
        "-d",
        help="Single CV JSON (personal, experiences, education, skills at top level)",
        exists=True,
        file_okay=True,
        dir_okay=False,
        readable=True,
    ),
    lang: Language = typer.Option(
        "en",
        "--lang",
        "-l",
        help="Language for labels (en, es, de)",
    ),
    out: Path = typer.Option(
        ...,
        "--out",
        "-o",
        help="Output PDF file path",
    ),
    debug_html: Path | None = typer.Option(
        None,
        "--debug-html",
        help="Save intermediate HTML to this path (for debugging)",
    ),
) -> None:
    """Build a CV PDF from JSON data files.

    Examples:
        lebgen build --personal data/personal.json --experience data/experience.json --out CV.pdf
        lebgen build --data data/cv.json --lang es --out CV.pdf
    """
    try:
        if data is not None:
            if personal is not None or experience is not None:
                console.print(
                    "[bold red]Error:[/bold red] use either [cyan]--data[/cyan] or both "
                    "[cyan]--personal[/cyan] and [cyan]--experience[/cyan], not both.",
                    style="red",
                )
                raise typer.Exit(code=1)
            with console.status("[bold blue]Loading data..."):
                personal_data, experience_data = load_cv_document(data)
        elif personal is not None and experience is not None:
            with console.status("[bold blue]Loading data..."):
                personal_data = load_personal(personal)
                experience_data = load_experience(experience)
        else:
            console.print(
                "[bold red]Error:[/bold red] provide [cyan]--data[/cyan] "
                "or both [cyan]--personal[/cyan] and [cyan]--experience[/cyan].",
                style="red",
            )
            raise typer.Exit(code=1)

        console.print("[green]✓[/green] Data loaded and validated")

        # Render HTML
        with console.status(f"[bold blue]Rendering CV (lang: {lang})..."):
            html = render_html(personal_data, experience_data, lang)

        console.print("[green]✓[/green] HTML rendered")

        # Save debug HTML if requested
        if debug_html:
            debug_html.parent.mkdir(parents=True, exist_ok=True)
            debug_html.write_text(html, encoding="utf-8")
            console.print(f"[dim]  Debug HTML saved to: {debug_html}[/dim]")

        # Generate PDF
        with console.status("[bold blue]Generating PDF..."):
            render_pdf(html, out)

        console.print("[green]✓[/green] PDF generated")

        # Success message
        console.print(
            Panel.fit(
                f"[bold green]CV successfully generated![/bold green]\n\n"
                f"[dim]Output:[/dim] {out.absolute()}\n"
                f"[dim]Language:[/dim] {lang}",
                border_style="green",
            )
        )

    except CVDataError as e:
        console.print(f"[bold red]Data Error:[/bold red]\n{e}", style="red")
        raise typer.Exit(code=1) from e

    except RenderError as e:
        console.print(f"[bold red]Render Error:[/bold red] {e}", style="red")
        raise typer.Exit(code=1) from e

    except Exception as e:
        console.print(f"[bold red]Unexpected Error:[/bold red] {e}", style="red")
        raise typer.Exit(code=1) from e


@app.command("build-web")
def build_web() -> None:
    """Build the package wheel (``uv build``) and sync it to ``web/wheels/`` for the Pyodide UI."""
    repo_root = Path(__file__).resolve().parent.parent.parent
    uv_exe = shutil.which("uv")
    if uv_exe is None:
        console.print("[bold red]Error:[/bold red] uv is not on PATH.")
        raise typer.Exit(code=1)

    try:
        subprocess.run([uv_exe, "build"], cwd=repo_root, check=True)
    except subprocess.CalledProcessError as exc:
        raise typer.Exit(exc.returncode) from exc

    try:
        dest = sync_wheel_to_web(repo_root)
    except NoWheelError as exc:
        console.print(f"[bold red]{exc}[/bold red]")
        raise typer.Exit(code=1) from exc

    console.print(f"[green]✓[/green] Pyodide wheel ready: [cyan]{dest}[/cyan]")


@app.command()
def version() -> None:
    """Show version information."""
    from lebgen import __version__

    console.print(f"[bold]lebgen[/bold] version [cyan]{__version__}[/cyan]")


if __name__ == "__main__":
    app()
