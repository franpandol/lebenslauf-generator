const PYODIDE_INDEX_URL = "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/";
const PREVIEW_DEBOUNCE_MS = 800;

function getById(id) {
    return document.getElementById(id);
}

let pyodideInstance = null;
let previewTimer = null;

function debouncePreview() {
    if (!pyodideInstance) {
        return;
    }
    if (previewTimer) {
        clearTimeout(previewTimer);
    }
    previewTimer = setTimeout(() => {
        previewTimer = null;
        refreshPreview();
    }, PREVIEW_DEBOUNCE_MS);
}

function setPreviewError(message) {
    const panel = getById("preview-panel");
    const esc = message
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
    panel.innerHTML = `<div class="panel-error"><h3>Preview unavailable</h3><p>${esc}</p></div>`;
}

function setPreviewHtml(html) {
    const panel = getById("preview-panel");
    const iframe = document.createElement("iframe");
    iframe.className = "preview-frame";
    iframe.title = "CV preview";
    iframe.srcdoc = html;
    panel.innerHTML = "";
    panel.appendChild(iframe);
}

async function refreshPreview() {
    if (!pyodideInstance) {
        return;
    }
    const pyodide = pyodideInstance;
    const personalJson = getById("personal_json").value;
    const experienceJson = getById("experience_json").value;
    const lang = getById("lang").value;
    const theme = getById("theme").value;

    pyodide.globals.set("personal_json", personalJson);
    pyodide.globals.set("experience_json", experienceJson);
    pyodide.globals.set("_lang", lang);
    pyodide.globals.set("_theme", theme);

    try {
        const jsonStr = await pyodide.runPythonAsync(`
import json
from cvgen.browser_api import render_cv_preview
json.dumps(render_cv_preview(personal_json, experience_json, _lang, _theme))
`);
        const data = JSON.parse(jsonStr);
        if (data.error) {
            setPreviewError(data.error);
        } else {
            setPreviewHtml(data.preview_html);
        }
    } catch (err) {
        setPreviewError(err instanceof Error ? err.message : String(err));
    }
}

function printPreview() {
    const iframe = getById("preview-panel").querySelector("iframe.preview-frame");
    if (!iframe || !iframe.contentWindow) {
        window.alert("Nothing to print yet. Wait for preview or fix errors.");
        return;
    }
    iframe.contentWindow.focus();
    iframe.contentWindow.print();
}

async function initPyodide() {
    const status = getById("pyodide-status");
    const previewBtn = getById("preview-button");
    const printBtn = getById("print-button");

    try {
        status.textContent = "Loading Pyodide…";
        const pyodide = await loadPyodide({ indexURL: PYODIDE_INDEX_URL });
        await pyodide.loadPackage("micropip");

        status.textContent = "Installing pydantic, jinja2…";
        await pyodide.runPythonAsync(`
import micropip
await micropip.install(["pydantic", "jinja2"])
`);

        status.textContent = "Loading wheel manifest…";
        const manResp = await fetch("wheels/manifest.json");
        if (!manResp.ok) {
            throw new Error(
                `Missing wheels/manifest.json (${manResp.status}). Run: uv run cvgen build-web`,
            );
        }
        const manifest = await manResp.json();
        const wheelFile = manifest.wheel;
        if (typeof wheelFile !== "string" || !wheelFile.endsWith(".whl")) {
            throw new Error("Invalid wheels/manifest.json: expected { \"wheel\": \"cvgen-…-py3-none-any.whl\" }");
        }

        status.textContent = "Loading CVGen wheel…";
        const wheelRel = `wheels/${wheelFile}`;
        const probe = await fetch(wheelRel);
        if (!probe.ok) {
            throw new Error(
                `Missing ${wheelRel} (${probe.status}). From repo root run: uv run cvgen build-web`,
            );
        }
        const probeBuf = await probe.arrayBuffer();
        const head = new Uint8Array(probeBuf, 0, Math.min(4, probeBuf.byteLength));
        if (head.length < 4 || head[0] !== 0x50 || head[1] !== 0x4b) {
            throw new Error(
                `${wheelRel} is not a valid .whl (expected a zip file). Re-run: uv run cvgen build-web`,
            );
        }

        // Install by absolute URL so micropip loads a real zip. Path-only install after FS.writeFile
        // can yield BadZipFile in some Pyodide/micropip builds.
        const wheelAbsUrl = new URL(wheelRel, window.location.href).href;
        pyodide.globals.set("_cvgen_wheel_url_json", JSON.stringify(wheelAbsUrl));

        await pyodide.runPythonAsync(`
import json
import micropip
_wheel_url = json.loads(_cvgen_wheel_url_json)
await micropip.install(_wheel_url, deps=False)
`);

        pyodideInstance = pyodide;
        status.textContent = "Ready.";
        previewBtn.disabled = false;
        printBtn.disabled = false;

        await refreshPreview();
    } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        status.textContent = `Error: ${msg}`;
        setPreviewError(msg);
    }
}

function triggerPreview() {
    const previewButton = getById("preview-button");
    if (previewButton && !previewButton.disabled) {
        previewButton.click();
    }
}

function importJsonBundle() {
    const fileInput = getById("json-file-input");
    const file = fileInput?.files?.[0];
    if (!file) {
        return;
    }

    const reader = new FileReader();
    reader.onload = () => {
        try {
            const payload = JSON.parse(String(reader.result));
            if (payload.personal) {
                getById("personal_json").value = JSON.stringify(payload.personal, null, 2);
            }
            if (payload.experience) {
                getById("experience_json").value = JSON.stringify(payload.experience, null, 2);
            }
            if (payload.lang) {
                getById("lang").value = payload.lang;
            }
            if (payload.theme) {
                getById("theme").value = payload.theme;
            }
            triggerPreview();
        } catch {
            window.alert("Invalid JSON bundle. Expected keys: personal and experience.");
        }
    };
    reader.readAsText(file, "utf-8");
}

function exportJsonBundle() {
    try {
        const personal = JSON.parse(getById("personal_json").value);
        const experience = JSON.parse(getById("experience_json").value);
        const lang = getById("lang").value;
        const theme = getById("theme").value;

        const bundle = { personal, experience, lang, theme };
        const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: "application/json" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = "cvgen-data.json";
        link.click();
        URL.revokeObjectURL(link.href);
    } catch {
        window.alert("Please provide valid JSON in both text areas before exporting.");
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const previewButton = getById("preview-button");
    const printButton = getById("print-button");
    const importButton = getById("import-json-button");
    const exportButton = getById("export-json-button");
    const personalTa = getById("personal_json");
    const experienceTa = getById("experience_json");
    const langSel = getById("lang");
    const themeSel = getById("theme");

    if (previewButton) {
        previewButton.addEventListener("click", () => {
            refreshPreview();
        });
    }
    if (printButton) {
        printButton.addEventListener("click", printPreview);
    }
    if (importButton) {
        importButton.addEventListener("click", importJsonBundle);
    }
    if (exportButton) {
        exportButton.addEventListener("click", exportJsonBundle);
    }

    ["keyup", "change"].forEach((ev) => {
        personalTa?.addEventListener(ev, debouncePreview);
        experienceTa?.addEventListener(ev, debouncePreview);
    });
    langSel?.addEventListener("change", debouncePreview);
    themeSel?.addEventListener("change", debouncePreview);

    initPyodide();
});
