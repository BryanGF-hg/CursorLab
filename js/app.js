
/**
 * Cursor Lab
 * app.js
 *
 * Punto de entrada y coordinador de la aplicación.
 */

import {
    CURSORS,
    WINDOWS_CURSORS,
    filterCursors,
    supportsCursor,
    getCursorCSS,
    copyText,
    getWindowsCursor,
    createCustomCursorURL,
    revokeCustomCursorURL
} from "./cursor-utils.js";

import {
    runAccessibilityTests,
    exportAccessibilityReport,
    testContrast
} from "./accessibility.js";

/* =========================================================
   CONFIGURACIÓN
========================================================= */

const STORAGE_KEYS = {
    theme: "cursor-lab-theme",
    language: "cursor-lab-language"
};

const DEFAULT_LANGUAGE = "es";
const DEFAULT_THEME = "light";

const FALLBACK_TRANSLATIONS = {
    es: {
        catalog: {
            supportYes: "Compatible",
            supportNo: "No compatible",
            supportUnknown: "No se pudo comprobar",
            copied: "CSS copiado al portapapeles.",
            copyError: "No se pudo copiar el CSS.",
            empty: "No se encontraron cursores.",
            selected: "Cursor seleccionado"
        },
        windows: {
            selected: "Puntero seleccionado",
            unsupported: "La equivalencia es aproximada."
        },
        custom: {
            loaded: "Archivo cargado. Comprueba su visualización en el área de prueba.",
            error: "No se pudo cargar el archivo.",
            removed: "Cursor personalizado eliminado."
        },
        accessibility: {
            pass: "Correcto",
            fail: "Error",
            warning: "Revisar",
            info: "Información",
            finished: "Comprobaciones finalizadas."
        }
    },
    en: {
        catalog: {
            supportYes: "Supported",
            supportNo: "Not supported",
            supportUnknown: "Could not be checked",
            copied: "CSS copied to clipboard.",
            copyError: "Could not copy CSS.",
            empty: "No cursors found.",
            selected: "Selected cursor"
        },
        windows: {
            selected: "Selected pointer",
            unsupported: "This is an approximate equivalent."
        },
        custom: {
            loaded: "File loaded. Test it in the preview area.",
            error: "Could not load the file.",
            removed: "Custom cursor removed."
        },
        accessibility: {
            pass: "Passed",
            fail: "Failed",
            warning: "Review",
            info: "Information",
            finished: "Checks completed."
        }
    },
    ca: {
        catalog: {
            supportYes: "Compatible",
            supportNo: "No compatible",
            supportUnknown: "No s'ha pogut comprovar",
            copied: "CSS copiat al porta-retalls.",
            copyError: "No s'ha pogut copiar el CSS.",
            empty: "No s'han trobat cursors.",
            selected: "Cursor seleccionat"
        },
        windows: {
            selected: "Punter seleccionat",
            unsupported: "L'equivalència és aproximada."
        },
        custom: {
            loaded: "Fitxer carregat. Comprova'l a l'àrea de prova.",
            error: "No s'ha pogut carregar el fitxer.",
            removed: "Cursor personalitzat eliminat."
        },
        accessibility: {
            pass: "Correcte",
            fail: "Error",
            warning: "Revisar",
            info: "Informació",
            finished: "Comprovacions finalitzades."
        }
    }
};

let currentLanguage = DEFAULT_LANGUAGE;
let currentTheme = DEFAULT_THEME;
let selectedCursor = "default";
let accessibilityResults = [];
let customCursorURL = null;
let translations = FALLBACK_TRANSLATIONS[DEFAULT_LANGUAGE];

/* =========================================================
   DOM UTILITIES
========================================================= */

const $ = (selector, root = document) => root.querySelector(selector);

const $$ = (selector, root = document) => [
    ...root.querySelectorAll(selector)
];

function setText(selector, value) {
    const element = $(selector);

    if (element) {
        element.textContent = value;
    }
}

function getTranslation(path, fallback = "") {
    const value = path.split(".").reduce((object, key) => {
        return object?.[key];
    }, translations);

    return typeof value === "string" ? value : fallback;
}

/* =========================================================
   INTERNATIONALIZATION
========================================================= */

async function loadLanguage(language) {
    if (!["es", "en", "ca"].includes(language)) {
        language = DEFAULT_LANGUAGE;
    }

    currentLanguage = language;
    translations = FALLBACK_TRANSLATIONS[language];

    try {
        const response = await fetch(`locales/${language}.json`);

        if (response.ok) {
            const json = await response.json();

            translations = {
                ...FALLBACK_TRANSLATIONS[language],
                ...json
            };
        }
    } catch (error) {
        console.info(
            `[Cursor Lab] No se pudo cargar locales/${language}.json. Se utiliza el diccionario de reserva.`
        );
    }

    document.documentElement.lang = language;

    $$("[data-i18n]").forEach((element) => {
        const key = element.dataset.i18n;
        const value = getTranslation(key);

        if (value) {
            element.textContent = value;
        }
    });

    $$("[data-i18n-placeholder]").forEach((element) => {
        const key = element.dataset.i18nPlaceholder;
        const value = getTranslation(key);

        if (value) {
            element.placeholder = value;
        }
    });

    $$("[data-i18n-aria-label]").forEach((element) => {
        const key = element.dataset.i18nAriaLabel;
        const value = getTranslation(key);

        if (value) {
            element.setAttribute("aria-label", value);
        }
    });

    localStorage.setItem(STORAGE_KEYS.language, language);

    renderCursorCatalog();
}

function initializeLanguage() {
    const savedLanguage = localStorage.getItem(STORAGE_KEYS.language);
    const selector = $("#language-select");

    const initialLanguage = savedLanguage || DEFAULT_LANGUAGE;

    if (selector) {
        selector.value = initialLanguage;

        selector.addEventListener("change", (event) => {
            loadLanguage(event.target.value);
        });
    }

    return loadLanguage(initialLanguage);
}

/* =========================================================
   THEME
========================================================= */

function applyTheme(theme) {
    currentTheme = theme === "dark" ? "dark" : "light";

    document.documentElement.dataset.theme = currentTheme;

    const button = $("#theme-toggle");

    if (button) {
        const isDark = currentTheme === "dark";

        button.setAttribute("aria-pressed", String(isDark));
        button.setAttribute(
            "aria-label",
            isDark ? "Activar tema claro" : "Activar tema oscuro"
        );
    }

    localStorage.setItem(STORAGE_KEYS.theme, currentTheme);
}

function initializeTheme() {
    const savedTheme = localStorage.getItem(STORAGE_KEYS.theme);

    const preferredTheme = window.matchMedia(
        "(prefers-color-scheme: dark)"
    ).matches ? "dark" : "light";

    applyTheme(savedTheme || preferredTheme);

    $("#theme-toggle")?.addEventListener("click", () => {
        applyTheme(currentTheme === "light" ? "dark" : "light");
    });
}

/* =========================================================
   CSS CURSOR CATALOG
========================================================= */

function createCursorCard(cursor) {
    const card = document.createElement("article");
    card.className = "cursor-card";
    card.dataset.cursor = cursor.name;

    const preview = document.createElement("button");
    preview.type = "button";
    preview.className = "cursor-card-preview";
    preview.style.cursor = cursor.name;
    preview.textContent = cursor.name;
    preview.setAttribute(
        "aria-label",
        `Probar cursor ${cursor.name}`
    );

    preview.addEventListener("click", () => {
        selectCursor(cursor.name);
    });

    const name = document.createElement("h3");
    name.textContent = cursor.name;

    const category = document.createElement("span");
    category.className = "cursor-card-category";
    category.textContent = cursor.category;

    const description = document.createElement("p");
    description.textContent = cursor.description;

    const support = document.createElement("span");
    support.className = "cursor-support";

    const compatible = supportsCursor(cursor.name);

    if (compatible === true) {
        support.textContent = getTranslation(
            "catalog.supportYes",
            "Compatible"
        );
        support.dataset.status = "supported";
    } else if (compatible === false) {
        support.textContent = getTranslation(
            "catalog.supportNo",
            "No compatible"
        );
        support.dataset.status = "unsupported";
    } else {
        support.textContent = getTranslation(
            "catalog.supportUnknown",
            "No se pudo comprobar"
        );
        support.dataset.status = "unknown";
    }

    const selectButton = document.createElement("button");
    selectButton.type = "button";
    selectButton.className = "button button-secondary";
    selectButton.textContent = getTranslation(
        "catalog.selected",
        "Seleccionar"
    );

    selectButton.addEventListener("click", () => {
        selectCursor(cursor.name);
    });

    card.append(
        preview,
        name,
        category,
        description,
        support,
        selectButton
    );

    return card;
}

function renderCursorCatalog() {
    const grid = $("#cursor-grid");

    if (!grid) return;

    const search = $("#cursor-search")?.value ?? "";
    const category = $("#cursor-category")?.value ?? "all";

    const filtered = filterCursors(search, category);

    grid.replaceChildren();

    filtered.forEach((cursor) => {
        grid.appendChild(createCursorCard(cursor));
    });

    const count = $("#cursor-count");

    if (count) {
        count.textContent = `${filtered.length} / ${CURSORS.length}`;
    }

    const empty = $("#catalog-empty");

    if (empty) {
        empty.hidden = filtered.length !== 0;
    }
}

function selectCursor(cursorName) {
    const cursor = CURSORS.find((item) => item.name === cursorName);

    if (!cursor) return;

    selectedCursor = cursorName;

    setText("#selected-cursor-name", cursor.name);
    setText("#selected-cursor-css", getCursorCSS(cursor.name));
    setText("#selected-cursor-description", cursor.description);

    const support = supportsCursor(cursor.name);

    setText(
        "#selected-cursor-support",
        support === true
            ? getTranslation("catalog.supportYes", "Compatible")
            : support === false
                ? getTranslation("catalog.supportNo", "No compatible")
                : getTranslation("catalog.supportUnknown", "No se pudo comprobar")
    );

    const preview = $("#cursor-preview");

    if (preview) {
        preview.style.cursor = cursor.name;
    }

    $$(".cursor-card").forEach((card) => {
        const active = card.dataset.cursor === cursorName;

        card.classList.toggle("is-selected", active);

        const button = $("button.button", card);

        if (button) {
            button.setAttribute("aria-pressed", String(active));
        }
    });
}

function initializeCatalog() {
    $("#cursor-search")?.addEventListener("input", renderCursorCatalog);
    $("#cursor-category")?.addEventListener("change", renderCursorCatalog);

    $("#clear-filters")?.addEventListener("click", () => {
        $("#cursor-search").value = "";
        $("#cursor-category").value = "all";
        renderCursorCatalog();
    });

    $("#copy-cursor-css")?.addEventListener("click", async () => {
        try {
            await copyText(getCursorCSS(selectedCursor));

            setText(
                "#copy-feedback",
                getTranslation("catalog.copied", "CSS copiado al portapapeles.")
            );
        } catch (error) {
            setText(
                "#copy-feedback",
                getTranslation("catalog.copyError", "No se pudo copiar el CSS.")
            );
        }
    });

    renderCursorCatalog();
    selectCursor(selectedCursor);
}

/* =========================================================
   WINDOWS CURSOR MODE
========================================================= */

function initializeWindowsMode() {
    const selector = $("#windows-cursor-select");

    if (!selector) return;

    const updateWindowsCursor = () => {
        const cursor = getWindowsCursor(selector.value);

        if (!cursor) return;

        setText("#windows-css-value", getCursorCSS(cursor.css));
        setText("#windows-cursor-description", cursor.description);

        const preview = $("#windows-preview-area");

        if (preview) {
            preview.style.cursor = cursor.css;
        }
    };

    selector.addEventListener("change", updateWindowsCursor);
    updateWindowsCursor();
}

/* =========================================================
   CUSTOM CURSOR FILES
========================================================= */

function initializeCustomCursor() {
    const input = $("#custom-cursor-file");
    const preview = $("#custom-cursor-preview");
    const feedback = $("#custom-cursor-feedback");

    if (!input || !preview) return;

    input.addEventListener("change", (event) => {
        const file = event.target.files?.[0];

        if (!file) return;

        try {
            if (customCursorURL) {
                revokeCustomCursorURL(customCursorURL);
                customCursorURL = null;
            }

            customCursorURL = createCustomCursorURL(file);

            preview.style.cursor =
                `url("${customCursorURL}"), auto`;

            if (feedback) {
                feedback.textContent = getTranslation(
                    "custom.loaded",
                    "Archivo cargado. Comprueba su visualización."
                );
            }
        } catch (error) {
            if (feedback) {
                feedback.textContent = error.message;
            }
        }
    });

    $("#clear-custom-cursor")?.addEventListener("click", () => {
        if (customCursorURL) {
            revokeCustomCursorURL(customCursorURL);
            customCursorURL = null;
        }

        preview.style.cursor = "auto";
        input.value = "";

        if (feedback) {
            feedback.textContent = getTranslation(
                "custom.removed",
                "Cursor personalizado eliminado."
            );
        }
    });

    window.addEventListener("beforeunload", () => {
        if (customCursorURL) {
            revokeCustomCursorURL(customCursorURL);
        }
    });
}

/* =========================================================
   ACCESSIBILITY TESTS
========================================================= */

function createAccessibilityResult(item) {
    const article = document.createElement("article");
    article.className = "accessibility-result";
    article.dataset.status = item.status;

    const heading = document.createElement("h3");
    heading.textContent = item.name;

    const status = document.createElement("span");
    status.className = "accessibility-status";

    const statusLabels = {
        pass: getTranslation("accessibility.pass", "Correcto"),
        fail: getTranslation("accessibility.fail", "Error"),
        warning: getTranslation("accessibility.warning", "Revisar"),
        info: getTranslation("accessibility.info", "Información")
    };

    status.textContent = statusLabels[item.status] ?? item.status;

    const description = document.createElement("p");
    description.textContent = item.message;

    const criterion = document.createElement("small");
    criterion.textContent = item.criterion
        ? `WCAG ${item.criterion}`
        : "";

    article.append(heading, status, description, criterion);

    return article;
}

function renderAccessibilityResults() {
    const container = $("#accessibility-results");

    if (!container) return;

    container.replaceChildren();

    accessibilityResults.forEach((item) => {
        container.appendChild(createAccessibilityResult(item));
    });

    const passed = accessibilityResults.filter(
        (item) => item.status === "pass"
    ).length;

    setText(
        "#accessibility-score",
        `${passed}/${accessibilityResults.length}`
    );

    const exportButton = $("#export-accessibility-report");

    if (exportButton) {
        exportButton.disabled = accessibilityResults.length === 0;
    }
}

function initializeAccessibility() {
    $("#run-accessibility-tests")?.addEventListener("click", () => {
        accessibilityResults = runAccessibilityTests();
        renderAccessibilityResults();

        const feedback = document.createElement("p");
        feedback.className = "accessibility-feedback";
        feedback.setAttribute("role", "status");
        feedback.textContent = getTranslation(
            "accessibility.finished",
            "Comprobaciones finalizadas."
        );

        $("#accessibility-results")?.appendChild(feedback);
    });

    $("#export-accessibility-report")?.addEventListener("click", () => {
        if (accessibilityResults.length > 0) {
            exportAccessibilityReport(accessibilityResults);
        }
    });
}

/* =========================================================
   COLOR CONTRAST UTILITIES
========================================================= */

function checkBrandContrast() {
    const root = getComputedStyle(document.documentElement);

    const foreground = root.getPropertyValue("--color-ink").trim();
    const background = root.getPropertyValue("--color-background").trim();

    if (!foreground || !background) return;

    const result = testContrast(foreground, background);

    console.info("[Cursor Lab] Contraste de la paleta:", result);
}

/* =========================================================
   APPLICATION INITIALIZATION
========================================================= */

async function initializeApp() {
    await initializeLanguage();

    initializeTheme();
    initializeCatalog();
    initializeWindowsMode();
    initializeCustomCursor();
    initializeAccessibility();

    const year = $("#current-year");

    if (year) {
        year.textContent = String(new Date().getFullYear());
    }

    checkBrandContrast();

    console.info("[Cursor Lab] Aplicación inicializada correctamente.");
}

document.addEventListener("DOMContentLoaded", initializeApp);

