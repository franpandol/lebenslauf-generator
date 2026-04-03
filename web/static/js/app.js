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
        labelCvJson: "CV document (JSON)",
        labelJsonEditors: "CV JSON",
        formatHelpSummary: "JSON format reference",
        formatHelpLead:
            "LebGen uses one JSON object with sections: personal (profile and contact), experiences (jobs), education, and skills. Dates are strings in ISO form YYYY-MM-DD. The in-browser preview uses the same validation as the lebgen CLI—fix any reported errors before printing to PDF.",
        formatHelpOverviewTitle: "Document structure",
        formatHelpOverviewP1:
            "The root object has exactly four keys: personal, experiences, education, and skills. Do not nest an experience object—list jobs under experiences at the top level.",
        formatHelpOverviewP2:
            "URLs must be valid with https://. Dates are strings \"YYYY-MM-DD\". Each social link’s platform must be one of the fixed enum values listed below (spelling and casing matter).",
        formatHelpOverviewP3:
            "Required fields and types match the Pydantic models in the lebgen package; optional keys can be omitted entirely—avoid null unless you truly need it.",
        formatHelpTipLi1:
            "Import / export adds lang and theme next to the CV object in one .json file; the editor shows only the CV body (personal, experiences, education, skills).",
        formatHelpTipLi2:
            "For a current role use \"current\": true and usually omit \"end\"; for past roles set \"end\" to the last day and \"current\": false.",
        formatHelpTipLi3:
            "skills is one object with six string arrays; if a category does not apply, use an empty array [].",
        formatHelpPersonalTitle: "Key: personal",
        formatHelpPersonalLi1: "full_name (text) is required.",
        formatHelpPersonalLi2: "title and summary are optional (text).",
        formatHelpPersonalLi3:
            "Under contact, email is required. Optional: phone, location, website (full https URL).",
        formatHelpPersonalLi4: "socials is an array of objects with platform and url (https).",
        formatHelpPlatformsIntro: "For each social entry, platform must be exactly",
        formatHelpPlatformsOutro: "and url a valid https URL.",
        formatHelpExperienceTitle: "Keys: experiences, education, skills",
        formatHelpExperienceLi1:
            "experiences: list of roles with role, company, start, and usually current (true/false). Use end only when the role is not current.",
        formatHelpExperienceLi2:
            "Per role, optional: location, summary, achievements (text lines), tech (text lines), projects (each with name, description; repo and link as https URLs).",
        formatHelpExperienceLi3: "education: degree and institution; start, end, and details optional.",
        formatHelpExperienceLi4:
            "skills: object with text arrays — languages, frameworks, databases, cloud, tools, soft_skills (use [] if empty).",
        cvPromptSummary: "Prompt: turn your CV into this JSON",
        cvPromptIntro:
            "Copy the prompt below into an AI assistant (ChatGPT, Claude, etc.). In the same chat, paste your raw CV text. Ask the model to output one valid JSON object with keys personal, experiences, education, and skills.",
        btnCopyCvPrompt: "Copy prompt",
        btnCopyCvPromptDone: "Copied to clipboard.",
        btnCopyCvPromptFail: "Could not copy (browser blocked clipboard). Select the text manually.",
        cvPromptTextareaLabel: "Prompt text to copy for AI-assisted JSON conversion",
        promptCvTransform: `You convert unstructured résumé or CV text into one JSON document for LebGen, a tool that renders CVs from JSON to PDF.

WORKFLOW
1) The user has pasted this entire instruction into an AI chat.
2) The user will next paste their CV as plain text (from Word, PDF export, LinkedIn, etc.).
3) You reply with a single JSON object only (one fenced code block is fine).

OUTPUT: one root object with exactly these four keys: personal, experiences, education, skills.

JSON rules: double-quoted strings only, no comments, no trailing commas, valid UTF-8.

personal — profile object
- full_name: string (required)
- title: string (optional)
- summary: string (optional)
- contact: object (required)
  - email: string (required)
  - phone, location, website: optional; website is full https URL if present
  - socials: array of { "platform": "<ENUM>", "url": "<https URL>" }
    platform must be exactly one of: Github, Gitlab, Linkedin, X, Medium, Website (case-sensitive).

experiences — array of jobs, most recent first
Each job:
- role, company: strings (required)
- start: "YYYY-MM-DD" (required)
- end: "YYYY-MM-DD" (optional; omit when current)
- current: boolean (required)
- location, summary: optional strings
- achievements, tech: arrays of strings ([] if none)
- projects: array of { "name", "description", "repo"?, "link"? } with optional https URLs

education — array of { "degree", "institution", "start"?, "end"?, "details"? }

skills — object with exactly these keys, each an array of strings ([] when empty):
languages, frameworks, databases, cloud, tools, soft_skills

GENERAL RULES
- Prefer omitting optional keys instead of null.
- Every URL must include https:// where required.
- Infer missing information only when clearly implied; never invent employers, degrees, or dates.
- Keep achievements concise and factual.

Wait for the user to paste their CV, then output the single JSON object as specified.`,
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
        alertInvalidBundle: "Invalid JSON file. Expected a CV object with personal, experiences, education, and skills (plus optional lang and theme).",
        alertExportInvalid: "Please provide valid CV JSON in the editor before exporting.",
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
        labelCvJson: "Documento CV (JSON)",
        labelJsonEditors: "JSON del CV",
        formatHelpSummary: "Referencia del formato JSON",
        formatHelpLead:
            "LebGen usa un solo objeto JSON con secciones: personal (perfil y contacto), experiences (empleos), education y skills. Las fechas son cadenas ISO AAAA-MM-DD. La vista previa valida igual que la CLI lebgen.",
        formatHelpOverviewTitle: "Estructura del documento",
        formatHelpOverviewP1:
            "El objeto raíz tiene cuatro claves: personal, experiences, education y skills. No anides un objeto experience: los empleos van en experiences al mismo nivel que personal.",
        formatHelpOverviewP2:
            "Las URLs deben ser válidas con https://. Las fechas son cadenas \"AAAA-MM-DD\". Cada platform de socials debe ser uno de los valores fijos indicados abajo (ortografía y mayúsculas exactas).",
        formatHelpOverviewP3:
            "Los campos obligatorios y los tipos coinciden con los modelos Pydantic del paquete lebgen; las claves opcionales pueden omitirse por completo—evita null salvo que sea necesario.",
        formatHelpTipLi1:
            "Importar / exportar añade lang y theme al archivo; el editor muestra solo el cuerpo del CV (personal, experiences, education, skills).",
        formatHelpTipLi2:
            "Para un puesto actual usa \"current\": true y suele omitirse \"end\"; para puestos pasados indica \"end\" y \"current\": false.",
        formatHelpTipLi3:
            "skills es un objeto con seis arrays de cadenas; si una categoría no aplica, usa un array vacío [].",
        formatHelpPersonalTitle: "Clave: personal",
        formatHelpPersonalLi1: "full_name (texto) es obligatorio.",
        formatHelpPersonalLi2: "title y summary son opcionales (texto).",
        formatHelpPersonalLi3:
            "En contact, email es obligatorio. Opcionales: phone, location, website (URL https completa).",
        formatHelpPersonalLi4: "socials es una lista de objetos con platform y url (https).",
        formatHelpPlatformsIntro: "En cada red social, platform debe ser exactamente",
        formatHelpPlatformsOutro: "y url una URL https válida.",
        formatHelpExperienceTitle: "Claves: experiences, education, skills",
        formatHelpExperienceLi1:
            "experiences: lista de puestos con role, company, start y normalmente current (true/false). Usa end solo si no es el puesto actual.",
        formatHelpExperienceLi2:
            "Por puesto, opcionales: location, summary, achievements (textos), tech (textos), projects (cada uno con name, description; repo y link como URLs https).",
        formatHelpExperienceLi3: "education: degree e institution; start, end y details opcionales.",
        formatHelpExperienceLi4:
            "skills: objeto con listas de texto — languages, frameworks, databases, cloud, tools, soft_skills (usa [] si está vacío).",
        cvPromptSummary: "Prompt: convertir tu CV a este JSON",
        cvPromptIntro:
            "Copia el prompt de abajo en un asistente de IA (ChatGPT, Claude, etc.). En el mismo chat pega tu CV en texto plano. Pide un único objeto JSON con las claves personal, experiences, education y skills.",
        btnCopyCvPrompt: "Copiar prompt",
        btnCopyCvPromptDone: "Copiado al portapapeles.",
        btnCopyCvPromptFail: "No se pudo copiar (el navegador bloqueó el portapapeles). Selecciona el texto a mano.",
        cvPromptTextareaLabel: "Texto del prompt para copiar y usar con IA",
        promptCvTransform: `Conviertes texto libre de un CV o currículum en un único documento JSON para LebGen, una herramienta que genera PDF de CV a partir de JSON.

FLUJO
1) El usuario ha pegado estas instrucciones completas en un chat de IA.
2) A continuación pegará su CV en texto plano (Word, exportación de PDF, LinkedIn, etc.).
3) Respondes con un solo objeto JSON (un bloque de código es suficiente).

SALIDA: un objeto raíz con exactamente estas cuatro claves: personal, experiences, education, skills.

Reglas JSON: solo comillas dobles, sin comentarios, sin comas finales, UTF-8 válido.

personal — objeto de perfil
- full_name (obligatorio), title, summary (opcionales)
- contact (obligatorio): email (obligatorio); phone, location, website (opcional, website https)
- socials: lista de { platform, url } con platform en Github, Gitlab, Linkedin, X, Medium, Website (mayúsculas exactas)

experiences — array de empleos, del más reciente al más antiguo
Cada empleo: role, company, start (AAAA-MM-DD), current (boolean); end opcional si no es actual; opcionales location, summary, achievements[], tech[], projects[] con name, description, repo/link https opcionales

education — array de degree, institution; start, end, details opcionales

skills — objeto con arrays de texto (vacíos como []): languages, frameworks, databases, cloud, tools, soft_skills

REGLAS GENERALES
- Omite claves opcionales en lugar de null.
- URLs con https:// donde corresponda.
- No inventes datos.
- Logros breves y fácticos.

Espera el CV del usuario y devuelve el objeto JSON único descrito.`,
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
        alertInvalidBundle: "JSON no válido. Se espera un CV con personal, experiences, education y skills (y opcionalmente lang y theme).",
        alertExportInvalid: "Introduce JSON de CV válido en el editor antes de exportar.",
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
        labelCvJson: "CV-Dokument (JSON)",
        labelJsonEditors: "CV-JSON",
        formatHelpSummary: "JSON-Format — Kurzreferenz",
        formatHelpLead:
            "LebGen nutzt ein einziges JSON-Objekt mit den Abschnitten personal (Profil und Kontakt), experiences (Jobs), education und skills. Daten sind Zeichenketten im ISO-Format JJJJ-MM-TT. Die Browser-Vorschau validiert wie die lebgen-CLI.",
        formatHelpOverviewTitle: "Aufbau des Dokuments",
        formatHelpOverviewP1:
            "Das Wurzelobjekt hat vier Schlüssel: personal, experiences, education und skills. Kein verschachteltes experience: Jobs stehen in experiences auf derselben Ebene wie personal.",
        formatHelpOverviewP2:
            "URLs müssen mit https:// gültig sein. Daten sind \"JJJJ-MM-TT\". Bei socials muss platform genau einer der festen Enum-Werte unten sein (Schreibweise und Groß/Klein beachten).",
        formatHelpOverviewP3:
            "Pflichtfelder und Typen entsprechen den Pydantic-Modellen im Paket lebgen; optionale Schlüssel können ganz fehlen — null nur wenn wirklich nötig.",
        formatHelpTipLi1:
            "Import/Export ergänzt lang und theme; der Editor zeigt nur den CV-Körper (personal, experiences, education, skills).",
        formatHelpTipLi2:
            "Für eine aktuelle Rolle \"current\": true und meist kein end; für frühere Rollen end setzen und \"current\": false.",
        formatHelpTipLi3:
            "skills ist ein Objekt mit sechs String-Arrays; nicht zutreffende Kategorien als leeres Array [].",
        formatHelpPersonalTitle: "Schlüssel: personal",
        formatHelpPersonalLi1: "full_name (Text) ist Pflicht.",
        formatHelpPersonalLi2: "title und summary sind optional (Text).",
        formatHelpPersonalLi3:
            "Unter contact ist email Pflicht. Optional: phone, location, website (vollständige https-URL).",
        formatHelpPersonalLi4: "socials ist eine Liste von Objekten mit platform und url (https).",
        formatHelpPlatformsIntro: "Pro Eintrag muss platform genau einer der Werte sein:",
        formatHelpPlatformsOutro: "und url eine gültige https-URL.",
        formatHelpExperienceTitle: "Schlüssel: experiences, education, skills",
        formatHelpExperienceLi1:
            "experiences: Liste von Positionen mit role, company, start und üblicherweise current (true/false). end nur setzen, wenn die Position nicht aktuell ist.",
        formatHelpExperienceLi2:
            "Pro Position optional: location, summary, achievements (Texte), tech (Texte), projects (je mit name, description; repo und link als https-URLs).",
        formatHelpExperienceLi3: "education: degree und institution; start, end und details optional.",
        formatHelpExperienceLi4:
            "skills: Objekt mit Text-Arrays — languages, frameworks, databases, cloud, tools, soft_skills (bei leer [] verwenden).",
        cvPromptSummary: "Prompt: CV in dieses JSON umwandeln",
        cvPromptIntro:
            "Kopiere den Prompt unten in einen KI-Assistenten (ChatGPT, Claude usw.). Füge im selben Chat deinen Roh-CV als Klartext ein. Bitte ein einziges JSON-Objekt mit personal, experiences, education und skills.",
        btnCopyCvPrompt: "Prompt kopieren",
        btnCopyCvPromptDone: "In die Zwischenablage kopiert.",
        btnCopyCvPromptFail: "Kopieren fehlgeschlagen (Browser blockiert). Text manuell markieren.",
        cvPromptTextareaLabel: "Prompt-Text zum Kopieren für KI-gestützte JSON-Umwandlung",
        promptCvTransform: `Du wandelst unstrukturierten Lebenslauf- oder CV-Text in ein einziges JSON-Dokument für LebGen um — ein Tool, das Lebensläufe aus JSON als PDF rendert.

ABLAUF
1) Der Nutzer hat diese gesamte Anweisung in einen KI-Chat eingefügt.
2) Als Nächstes fügt er seinen CV als Klartext ein (Word, PDF-Export, LinkedIn usw.).
3) Du antwortest mit genau einem Wurzelobjekt (ein JSON-Codeblock reicht).

AUSGABE: Wurzelobjekt mit genau diesen vier Schlüsseln: personal, experiences, education, skills.

JSON-Regeln: doppelte Anführungszeichen für Strings, keine Kommentare, keine nachgestellten Kommas, gültiges UTF-8.

personal — Profilobjekt
- full_name (Pflicht), title, summary (optional)
- contact (Pflicht): email (Pflicht); phone, location, website optional (website https)
- socials: Liste aus { platform, url } mit platform in Github, Gitlab, Linkedin, X, Medium, Website (exakt wie angegeben)

experiences — Array von Jobs, neueste zuerst
Pro Job: role, company, start (JJJJ-MM-TT), current (boolean); end optional wenn nicht aktuell; optional location, summary, achievements[], tech[], projects[] mit name, description, repo/link https optional

education — Array aus degree, institution; start, end, details optional

skills — Objekt mit Text-Arrays (leer als []): languages, frameworks, databases, cloud, tools, soft_skills

ALLGEMEINE REGELN
- Optionale Schlüssel weglassen statt null.
- URLs mit https:// wo nötig.
- Nichts erfinden.
- Achievements kurz und sachlich.

Warte auf den CV des Nutzers und liefere das beschriebene JSON-Objekt.`,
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
        alertInvalidBundle:
            "Ungültiges JSON. Erwartet: CV mit personal, experiences, education und skills (optional lang und theme).",
        alertExportInvalid: "Bitte gültiges CV-JSON im Editor eingeben, bevor du exportierst.",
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

    syncCvPromptUi();
}

function syncCvPromptUi() {
    const ta = getById("cv-prompt-textarea");
    if (ta) {
        ta.value = tUi("promptCvTransform");
        ta.setAttribute("aria-label", tUi("cvPromptTextareaLabel"));
    }
    const fb = getById("copy-cv-prompt-feedback");
    if (fb) {
        fb.textContent = "";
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
    const cvJson = getById("cv_json").value;
    const lang = getById("lang").value;
    const theme = getById("theme").value;

    pyodide.globals.set("cv_json", cvJson);
    pyodide.globals.set("_lang", lang);
    pyodide.globals.set("_theme", theme);

    try {
        const jsonStr = await pyodide.runPythonAsync(`
import json
from lebgen.browser_api import render_cv_preview
json.dumps(render_cv_preview(cv_json, _lang, _theme))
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
            const metaLang = payload.lang;
            const metaTheme = payload.theme;
            const doc = { ...payload };
            delete doc.lang;
            delete doc.theme;
            getById("cv_json").value = JSON.stringify(doc, null, 2);
            if (metaLang) {
                getById("lang").value = metaLang;
            }
            if (metaTheme) {
                getById("theme").value = metaTheme;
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
        const doc = JSON.parse(getById("cv_json").value);
        const lang = getById("lang").value;
        const theme = getById("theme").value;

        const bundle = { ...doc, lang, theme };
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
    const cvTa = getById("cv_json");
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
        cvTa?.addEventListener(ev, debouncePreview);
    });
    langSel?.addEventListener("change", debouncePreview);
    themeSel?.addEventListener("change", debouncePreview);

    let copyCvPromptTimer = null;
    const copyCvPromptBtn = getById("copy-cv-prompt-button");
    const copyCvPromptFb = getById("copy-cv-prompt-feedback");
    if (copyCvPromptBtn) {
        copyCvPromptBtn.addEventListener("click", async () => {
            const ta = getById("cv-prompt-textarea");
            if (!ta) {
                return;
            }
            try {
                await navigator.clipboard.writeText(ta.value);
                if (copyCvPromptFb) {
                    copyCvPromptFb.textContent = tUi("btnCopyCvPromptDone");
                }
                if (copyCvPromptTimer !== null) {
                    window.clearTimeout(copyCvPromptTimer);
                }
                copyCvPromptTimer = window.setTimeout(() => {
                    if (copyCvPromptFb) {
                        copyCvPromptFb.textContent = "";
                    }
                    copyCvPromptTimer = null;
                }, 2800);
            } catch {
                if (copyCvPromptFb) {
                    copyCvPromptFb.textContent = tUi("btnCopyCvPromptFail");
                }
            }
        });
    }

    initPyodide();
});
