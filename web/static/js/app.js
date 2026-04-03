const PYODIDE_INDEX_URL = "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/";
const PREVIEW_DEBOUNCE_MS = 800;
const UI_LANG_STORAGE_KEY = "lebgen-ui-lang";

/** @type {"en" | "es" | "de"} */
let uiLang = "es";

const UI_STRINGS = {
    en: {
        productName: "LebGen",
        tagline:
            "Generate polished CV PDFs from structured JSON in your browser (Pyodide). Use Print → Save as PDF for download.",
        labelUiLanguage: "Interface language",
        headingCvOutput: "Generated CV language",
        hintCvLanguage:
            "Section headings and dates in the preview and printed PDF follow this language. It is separate from the interface language in the header.",
        labelCvLanguage: "Language for generated CV",
        labelTheme: "Theme",
        optThemeModern: "Modern",
        labelPersonalJson: "Personal JSON",
        labelExperienceJson: "Experience JSON",
        labelJsonEditors: "JSON editors",
        formatHelpSummary: "JSON format reference",
        formatHelpLead:
            "Two JSON objects: identity and contact in the left editor; work history, education, and skills in the right. Dates use ISO YYYY-MM-DD. If something does not match the schema, the preview shows a validation error.",
        formatHelpPersonalTitle: "Personal (left editor)",
        formatHelpPersonalLi1: "full_name (text) is required.",
        formatHelpPersonalLi2: "title and summary are optional (text).",
        formatHelpPersonalLi3:
            "Under contact, email is required. Optional: phone, location, website (full https URL).",
        formatHelpPersonalLi4: "socials is an array of objects with platform and url (https).",
        formatHelpPlatformsIntro: "For each social entry, platform must be exactly",
        formatHelpPlatformsOutro: "and url a valid https URL.",
        formatHelpExperienceTitle: "Experience (right editor)",
        formatHelpExperienceLi1:
            "experiences: list of roles with role, company, start, and usually current (true/false). Use end only when the role is not current.",
        formatHelpExperienceLi2:
            "Per role, optional: location, summary, achievements (text lines), tech (text lines), projects (each with name, description; repo and link as https URLs).",
        formatHelpExperienceLi3: "education: degree and institution; start, end, and details optional.",
        formatHelpExperienceLi4:
            "skills: object with text arrays — languages, frameworks, databases, cloud, tools, soft_skills (use [] if empty).",
        editorHeading: "Editor",
        editorHelp:
            "Edit JSON below. Preview runs locally via Python in the browser. Serve this folder over HTTP (not file://) so the wheel can load.",
        statusInitializing: "Initializing…",
        statusLoadingPyodide: "Loading Pyodide…",
        statusInstallingDeps: "Installing pydantic, jinja2…",
        statusLoadingManifest: "Loading wheel manifest…",
        statusLoadingWheel: "Loading LebGen wheel…",
        statusReady: "Ready.",
        statusErrorPrefix: "Error:",
        btnRefreshPreview: "Refresh preview",
        btnPrintPdf: "Print / Save as PDF",
        actionGroupPdf: "PDF",
        actionGroupFiles: "JSON files",
        btnImport: "Import from JSON file",
        btnExport: "Export JSON bundle",
        previewHeading: "Live Preview",
        previewUnavailable: "Preview unavailable",
        iframePreviewTitle: "CV preview",
        optLangEn: "English",
        optLangEs: "Spanish",
        optLangDe: "German",
        alertNothingToPrint: "Nothing to print yet. Wait for preview or fix errors.",
        alertInvalidBundle: "Invalid JSON bundle. Expected keys: personal and experience.",
        alertExportInvalid: "Please provide valid JSON in both text areas before exporting.",
        errorMissingManifest:
            "Missing wheels/manifest.json ({status}). Run: uv run lebgen build-web",
        errorInvalidManifest:
            'Invalid wheels/manifest.json: expected { "wheel": "lebgen-…-py3-none-any.whl" }',
        errorMissingWheel:
            "Missing {path} ({status}). From repo root run: uv run lebgen build-web",
        errorInvalidWheel:
            "{path} is not a valid .whl (expected a zip file). Re-run: uv run lebgen build-web",
    },
    es: {
        productName: "LebGen",
        tagline:
            "Genera CV en PDF a partir de JSON en el navegador (Pyodide). Usa Imprimir → Guardar como PDF para descargar.",
        labelUiLanguage: "Idioma de la interfaz",
        headingCvOutput: "Idioma del CV generado",
        hintCvLanguage:
            "Los títulos de sección y las fechas en la vista previa y el PDF siguen este idioma. Es independiente del idioma de la interfaz en la cabecera.",
        labelCvLanguage: "Idioma del CV generado",
        labelTheme: "Tema",
        optThemeModern: "Moderno",
        labelPersonalJson: "JSON personal",
        labelExperienceJson: "JSON de experiencia",
        labelJsonEditors: "Editores JSON",
        formatHelpSummary: "Referencia del formato JSON",
        formatHelpLead:
            "Dos objetos JSON: identidad y contacto en el editor izquierdo; experiencia laboral, formación y habilidades en el derecho. Las fechas van en formato ISO AAAA-MM-DD. Si algo no encaja con el esquema, la vista previa mostrará el error de validación.",
        formatHelpPersonalTitle: "JSON personal (editor izquierdo)",
        formatHelpPersonalLi1: "full_name (texto) es obligatorio.",
        formatHelpPersonalLi2: "title y summary son opcionales (texto).",
        formatHelpPersonalLi3:
            "En contact, email es obligatorio. Opcionales: phone, location, website (URL https completa).",
        formatHelpPersonalLi4: "socials es una lista de objetos con platform y url (https).",
        formatHelpPlatformsIntro: "En cada red social, platform debe ser exactamente",
        formatHelpPlatformsOutro: "y url una URL https válida.",
        formatHelpExperienceTitle: "JSON de experiencia (editor derecho)",
        formatHelpExperienceLi1:
            "experiences: lista de puestos con role, company, start y normalmente current (true/false). Usa end solo si no es el puesto actual.",
        formatHelpExperienceLi2:
            "Por puesto, opcionales: location, summary, achievements (textos), tech (textos), projects (cada uno con name, description; repo y link como URLs https).",
        formatHelpExperienceLi3: "education: degree e institution; start, end y details opcionales.",
        formatHelpExperienceLi4:
            "skills: objeto con listas de texto — languages, frameworks, databases, cloud, tools, soft_skills (usa [] si está vacío).",
        editorHeading: "Editor",
        editorHelp:
            "Edita el JSON de abajo. La vista previa se ejecuta en Python en tu navegador. Sirve esta carpeta por HTTP (no file://) para poder cargar el paquete wheel.",
        statusInitializing: "Iniciando…",
        statusLoadingPyodide: "Cargando Pyodide…",
        statusInstallingDeps: "Instalando pydantic, jinja2…",
        statusLoadingManifest: "Cargando manifiesto del wheel…",
        statusLoadingWheel: "Cargando paquete LebGen…",
        statusReady: "Listo.",
        statusErrorPrefix: "Error:",
        btnRefreshPreview: "Actualizar vista previa",
        btnPrintPdf: "Imprimir / Guardar como PDF",
        actionGroupPdf: "PDF",
        actionGroupFiles: "Archivos JSON",
        btnImport: "Importar desde archivo JSON",
        btnExport: "Exportar paquete JSON",
        previewHeading: "Vista previa",
        previewUnavailable: "Vista previa no disponible",
        iframePreviewTitle: "Vista previa del CV",
        optLangEn: "Inglés",
        optLangEs: "Español",
        optLangDe: "Alemán",
        alertNothingToPrint: "Aún no hay nada que imprimir. Espera la vista previa o corrige los errores.",
        alertInvalidBundle: "Paquete JSON no válido. Se esperan las claves: personal y experience.",
        alertExportInvalid: "Introduce JSON válido en ambas áreas de texto antes de exportar.",
        errorMissingManifest:
            "Falta wheels/manifest.json ({status}). Ejecuta: uv run lebgen build-web",
        errorInvalidManifest:
            'wheels/manifest.json no válido: se espera { "wheel": "lebgen-…-py3-none-any.whl" }',
        errorMissingWheel:
            "Falta {path} ({status}). Desde la raíz del repo ejecuta: uv run lebgen build-web",
        errorInvalidWheel:
            "{path} no es un .whl válido (se espera un zip). Ejecuta de nuevo: uv run lebgen build-web",
    },
    de: {
        productName: "LebGen",
        tagline:
            "Erzeuge professionelle CV-PDFs aus JSON im Browser (Pyodide). Zum Speichern: Drucken → Als PDF speichern.",
        labelUiLanguage: "Oberflächensprache",
        headingCvOutput: "Sprache des erzeugten Lebenslaufs",
        hintCvLanguage:
            "Überschriften und Datumsangaben in Vorschau und PDF folgen dieser Sprache. Sie ist unabhängig von der Oberflächensprache oben.",
        labelCvLanguage: "Sprache für den erzeugten Lebenslauf",
        labelTheme: "Design",
        optThemeModern: "Modern",
        labelPersonalJson: "JSON Personendaten",
        labelExperienceJson: "JSON Berufserfahrung",
        labelJsonEditors: "JSON-Editoren",
        formatHelpSummary: "JSON-Format — Kurzreferenz",
        formatHelpLead:
            "Zwei JSON-Objekte: Identität und Kontakt im linken Editor; Berufserfahrung, Ausbildung und Fähigkeiten im rechten. Daten im ISO-Format JJJJ-MM-TT. Weicht etwas vom Schema ab, zeigt die Vorschau einen Validierungsfehler.",
        formatHelpPersonalTitle: "JSON Personendaten (links)",
        formatHelpPersonalLi1: "full_name (Text) ist Pflicht.",
        formatHelpPersonalLi2: "title und summary sind optional (Text).",
        formatHelpPersonalLi3:
            "Unter contact ist email Pflicht. Optional: phone, location, website (vollständige https-URL).",
        formatHelpPersonalLi4: "socials ist eine Liste von Objekten mit platform und url (https).",
        formatHelpPlatformsIntro: "Pro Eintrag muss platform genau einer der Werte sein:",
        formatHelpPlatformsOutro: "und url eine gültige https-URL.",
        formatHelpExperienceTitle: "JSON Berufserfahrung (rechts)",
        formatHelpExperienceLi1:
            "experiences: Liste von Positionen mit role, company, start und üblicherweise current (true/false). end nur setzen, wenn die Position nicht aktuell ist.",
        formatHelpExperienceLi2:
            "Pro Position optional: location, summary, achievements (Texte), tech (Texte), projects (je mit name, description; repo und link als https-URLs).",
        formatHelpExperienceLi3: "education: degree und institution; start, end und details optional.",
        formatHelpExperienceLi4:
            "skills: Objekt mit Text-Arrays — languages, frameworks, databases, cloud, tools, soft_skills (bei leer [] verwenden).",
        editorHeading: "Editor",
        editorHelp:
            "JSON unten bearbeiten. Die Vorschau läuft lokal mit Python im Browser. Diesen Ordner per HTTP bereitstellen (nicht file://), damit das Wheel geladen werden kann.",
        statusInitializing: "Wird gestartet…",
        statusLoadingPyodide: "Pyodide wird geladen…",
        statusInstallingDeps: "pydantic, jinja2 werden installiert…",
        statusLoadingManifest: "Wheel-Manifest wird geladen…",
        statusLoadingWheel: "LebGen-Wheel wird geladen…",
        statusReady: "Fertig.",
        statusErrorPrefix: "Fehler:",
        btnRefreshPreview: "Vorschau aktualisieren",
        btnPrintPdf: "Drucken / Als PDF speichern",
        actionGroupPdf: "PDF",
        actionGroupFiles: "JSON-Dateien",
        btnImport: "Aus JSON-Datei importieren",
        btnExport: "JSON-Paket exportieren",
        previewHeading: "Vorschau",
        previewUnavailable: "Vorschau nicht verfügbar",
        iframePreviewTitle: "Lebenslauf-Vorschau",
        optLangEn: "Englisch",
        optLangEs: "Spanisch",
        optLangDe: "Deutsch",
        alertNothingToPrint:
            "Noch nichts zum Drucken. Warte auf die Vorschau oder behebe Fehler.",
        alertInvalidBundle: "Ungültiges JSON-Paket. Erwartete Schlüssel: personal und experience.",
        alertExportInvalid: "Bitte gültiges JSON in beiden Textfeldern eingeben, bevor du exportierst.",
        errorMissingManifest:
            "wheels/manifest.json fehlt ({status}). Ausführen: uv run lebgen build-web",
        errorInvalidManifest:
            'Ungültige wheels/manifest.json: erwartet { "wheel": "lebgen-…-py3-none-any.whl" }',
        errorMissingWheel:
            "{path} fehlt ({status}). Im Projektroot ausführen: uv run lebgen build-web",
        errorInvalidWheel:
            "{path} ist kein gültiges .whl (ZIP erwartet). Erneut ausführen: uv run lebgen build-web",
    },
};

function getById(id) {
    return document.getElementById(id);
}

function detectDefaultUiLang() {
    try {
        const stored = localStorage.getItem(UI_LANG_STORAGE_KEY);
        if (stored === "en" || stored === "es" || stored === "de") {
            return stored;
        }
    } catch {
        /* private mode */
    }
    const nav = ((typeof navigator !== "undefined" && navigator.language) || "").toLowerCase();
    if (nav.startsWith("de")) {
        return "de";
    }
    return "es";
}

/**
 * @param {string} key
 * @param {Record<string, string | number>} [vars]
 */
function tUi(key, vars) {
    const table = UI_STRINGS[uiLang] || UI_STRINGS.en;
    let s = table[key] || UI_STRINGS.en[key] || key;
    if (vars) {
        for (const [k, v] of Object.entries(vars)) {
            s = s.replaceAll(`{${k}}`, String(v));
        }
    }
    return s;
}

function applyUiLanguage() {
    document.documentElement.lang = uiLang === "es" ? "es" : uiLang === "de" ? "de" : "en";
    document.title = tUi("productName");

    document.querySelectorAll("[data-i18n]").forEach((el) => {
        const key = el.getAttribute("data-i18n");
        if (key) {
            el.textContent = tUi(key);
        }
    });

    document.querySelectorAll("option[data-i18n-opt]").forEach((opt) => {
        const key = opt.getAttribute("data-i18n-opt");
        if (key) {
            opt.textContent = tUi(key);
        }
    });

    const uiSel = getById("ui-lang");
    if (uiSel) {
        uiSel.setAttribute("aria-label", tUi("labelUiLanguage"));
    }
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
    const title = tUi("previewUnavailable");
    panel.innerHTML = `<div class="panel-error"><h3>${title}</h3><p>${esc}</p></div>`;
}

function setPreviewHtml(html) {
    const panel = getById("preview-panel");
    const iframe = document.createElement("iframe");
    iframe.className = "preview-frame";
    iframe.title = tUi("iframePreviewTitle");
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
from lebgen.browser_api import render_cv_preview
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
        window.alert(tUi("alertNothingToPrint"));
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
        status.textContent = tUi("statusLoadingPyodide");
        const pyodide = await loadPyodide({ indexURL: PYODIDE_INDEX_URL });
        await pyodide.loadPackage("micropip");

        status.textContent = tUi("statusInstallingDeps");
        await pyodide.runPythonAsync(`
import micropip
await micropip.install(["pydantic", "jinja2"])
`);

        status.textContent = tUi("statusLoadingManifest");
        const manResp = await fetch("wheels/manifest.json", { cache: "no-store" });
        if (!manResp.ok) {
            throw new Error(tUi("errorMissingManifest", { status: String(manResp.status) }));
        }
        const manifest = await manResp.json();
        const wheelFile = manifest.wheel;
        if (typeof wheelFile !== "string" || !wheelFile.endsWith(".whl")) {
            throw new Error(tUi("errorInvalidManifest"));
        }
        const cacheKey =
            typeof manifest.package_version === "string" && manifest.package_version
                ? manifest.package_version
                : wheelFile;
        const wheelUrlBusted = (relPath) => {
            const u = new URL(relPath, window.location.href);
            u.searchParams.set("v", cacheKey);
            return u.href;
        };

        status.textContent = tUi("statusLoadingWheel");
        const wheelRel = `wheels/${wheelFile}`;
        const probe = await fetch(wheelUrlBusted(wheelRel), { cache: "no-store" });
        if (!probe.ok) {
            throw new Error(
                tUi("errorMissingWheel", { path: wheelRel, status: String(probe.status) }),
            );
        }
        const probeBuf = await probe.arrayBuffer();
        const head = new Uint8Array(probeBuf, 0, Math.min(4, probeBuf.byteLength));
        if (head.length < 4 || head[0] !== 0x50 || head[1] !== 0x4b) {
            throw new Error(tUi("errorInvalidWheel", { path: wheelRel }));
        }

        const wheelAbsUrl = wheelUrlBusted(wheelRel);
        pyodide.globals.set("_lebgen_wheel_url_json", JSON.stringify(wheelAbsUrl));

        await pyodide.runPythonAsync(`
import json
import micropip
_wheel_url = json.loads(_lebgen_wheel_url_json)
await micropip.install(_wheel_url, deps=False)
`);

        pyodideInstance = pyodide;
        status.textContent = tUi("statusReady");
        previewBtn.disabled = false;
        printBtn.disabled = false;

        await refreshPreview();
    } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        status.textContent = `${tUi("statusErrorPrefix")} ${msg}`;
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
            window.alert(tUi("alertInvalidBundle"));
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
        link.download = "lebgen-data.json";
        link.click();
        URL.revokeObjectURL(link.href);
    } catch {
        window.alert(tUi("alertExportInvalid"));
    }
}

document.addEventListener("DOMContentLoaded", () => {
    uiLang = detectDefaultUiLang();
    const uiLangSelect = getById("ui-lang");
    if (uiLangSelect) {
        uiLangSelect.value = uiLang;
        uiLangSelect.addEventListener("change", () => {
            const v = uiLangSelect.value;
            uiLang = v === "es" ? "es" : v === "de" ? "de" : "en";
            try {
                localStorage.setItem(UI_LANG_STORAGE_KEY, uiLang);
            } catch {
                /* ignore */
            }
            applyUiLanguage();
        });
    }
    applyUiLanguage();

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
