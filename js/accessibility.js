
/**
 * Cursor Lab
 * accessibility.js
 *
 * Comprobaciones automáticas orientadas a WCAG 2.0 AA.
 */

const CONTRAST_THRESHOLD_NORMAL = 4.5;
const CONTRAST_THRESHOLD_LARGE = 3;

function parseColor(color) {
    if (!color || color === "transparent") {
        return null;
    }

    const match = color.match(/rgba?\(([^)]+)\)/);

    if (!match) {
        return null;
    }

    const values = match[1].split(",").map(Number);

    if (values.length < 3 || values.slice(0, 3).some(Number.isNaN)) {
        return null;
    }

    return {
        r: values[0],
        g: values[1],
        b: values[2],
        a: values.length === 4 ? values[3] : 1
    };
}

function getLuminance(color) {
    const channels = [color.r, color.g, color.b].map((value) => {
        const channel = value / 255;

        return channel <= 0.04045
            ? channel / 12.92
            : Math.pow((channel + 0.055) / 1.055, 2.4);
    });

    return (
        0.2126 * channels[0] +
        0.7152 * channels[1] +
        0.0722 * channels[2]
    );
}

export function getContrastRatio(foreground, background) {
    const fg = parseColor(foreground);
    const bg = parseColor(background);

    if (!fg || !bg || fg.a < 1 || bg.a < 1) {
        return null;
    }

    const luminance1 = getLuminance(fg);
    const luminance2 = getLuminance(bg);

    const lighter = Math.max(luminance1, luminance2);
    const darker = Math.min(luminance1, luminance2);

    return (lighter + 0.05) / (darker + 0.05);
}

function result(id, name, status, message, criterion = "") {
    return { id, name, status, message, criterion };
}

function checkDocumentLanguage() {
    const language = document.documentElement.lang.trim();

    return result(
        "language",
        "Idioma del documento",
        language ? "pass" : "fail",
        language
            ? `Idioma declarado: ${language}`
            : "El documento no declara un idioma.",
        "3.1.1"
    );
}

function checkImages() {
    const images = [...document.images];

    const missing = images.filter((image) => {
        return !image.hasAttribute("alt");
    });

    return result(
        "images",
        "Alternativas textuales",
        missing.length ? "fail" : "pass",
        missing.length
            ? `${missing.length} imagen(es) no tienen atributo alt.`
            : "Todas las imágenes tienen atributo alt.",
        "1.1.1"
    );
}

function checkFormLabels() {
    const controls = [
        ...document.querySelectorAll("input, select, textarea")
    ].filter((element) => {
        return !["hidden", "submit", "button", "reset"].includes(element.type);
    });

    const missing = controls.filter((element) => {
        if (element.labels?.length) return false;
        if (element.getAttribute("aria-label")) return false;
        if (element.getAttribute("aria-labelledby")) return false;
        return true;
    });

    return result(
        "labels",
        "Etiquetas de formularios",
        missing.length ? "fail" : "pass",
        missing.length
            ? `${missing.length} control(es) no tienen una etiqueta accesible.`
            : "Todos los controles tienen una etiqueta accesible.",
        "3.3.2"
    );
}

function checkButtons() {
    const buttons = [...document.querySelectorAll("button")];

    const invalid = buttons.filter((button) => {
        const hasText = button.textContent.trim().length > 0;
        const hasLabel =
            button.hasAttribute("aria-label") ||
            button.hasAttribute("aria-labelledby");

        return !hasText && !hasLabel;
    });

    return result(
        "buttons",
        "Nombre accesible de botones",
        invalid.length ? "fail" : "pass",
        invalid.length
            ? `${invalid.length} botón(es) no tienen nombre accesible.`
            : "Todos los botones tienen un nombre accesible.",
        "4.1.2"
    );
}

function checkHeadings() {
    const headings = [...document.querySelectorAll("h1, h2, h3, h4, h5, h6")];

    const empty = headings.filter((heading) => !heading.textContent.trim());

    const h1Count = headings.filter((heading) => heading.tagName === "H1").length;

    const issues = [];

    if (empty.length) {
        issues.push(`${empty.length} encabezado(s) vacío(s)`);
    }

    if (h1Count === 0) {
        issues.push("No existe un encabezado principal H1");
    }

    return result(
        "headings",
        "Estructura de encabezados",
        issues.length ? "warning" : "pass",
        issues.length ? issues.join(". ") : "Los encabezados tienen contenido y existe un H1.",
        "1.3.1"
    );
}

function checkKeyboardFocus() {
    const interactive = [
        ...document.querySelectorAll(
            "a[href], button, input, select, textarea, [tabindex]"
        )
    ];

    const invisible = interactive.filter((element) => {
        if (element.disabled || element.tabIndex < 0) return false;

        const style = getComputedStyle(element);

        return (
            style.outlineStyle === "none" &&
            style.boxShadow === "none"
        );
    });

    return result(
        "focus",
        "Elementos interactivos y foco",
        invisible.length ? "warning" : "pass",
        invisible.length
            ? `${invisible.length} elemento(s) podrían necesitar una revisión visual del foco.`
            : "No se han detectado elementos interactivos sin indicador de foco evidente.",
        "2.4.7"
    );
}

function checkSvgAccessibility() {
    const svgs = [...document.querySelectorAll("svg")];

    const invalid = svgs.filter((svg) => {
        if (svg.getAttribute("aria-hidden") === "true") return false;

        const hasLabel =
            svg.hasAttribute("aria-label") ||
            svg.hasAttribute("aria-labelledby") ||
            svg.querySelector("title");

        return !hasLabel;
    });

    return result(
        "svg",
        "Accesibilidad SVG",
        invalid.length ? "warning" : "pass",
        invalid.length
            ? `${invalid.length} SVG visible(s) sin nombre accesible detectable.`
            : "Los SVG visibles tienen una descripción o nombre accesible.",
        "1.1.1"
    );
}

function checkDocumentTitle() {
    const valid = document.title.trim().length > 0;

    return result(
        "title",
        "Título del documento",
        valid ? "pass" : "fail",
        valid ? `Título: ${document.title}` : "El documento no tiene título.",
        "2.4.2"
    );
}

function checkLinks() {
    const links = [...document.querySelectorAll("a[href]")];

    const invalid = links.filter((link) => {
        const hasText = link.textContent.trim().length > 0;
        const hasLabel =
            link.hasAttribute("aria-label") ||
            link.hasAttribute("aria-labelledby");

        return !hasText && !hasLabel;
    });

    return result(
        "links",
        "Nombre accesible de enlaces",
        invalid.length ? "fail" : "pass",
        invalid.length
            ? `${invalid.length} enlace(s) sin nombre accesible.`
            : "Todos los enlaces tienen nombre accesible.",
        "2.4.4"
    );
}

function checkReducedMotion() {
    const hasPreference = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    return result(
        "motion",
        "Preferencia de movimiento reducido",
        "info",
        hasPreference
            ? "El sistema solicita movimiento reducido. Revisa que las animaciones lo respeten."
            : "No se ha solicitado movimiento reducido por el sistema.",
        "2.3.3"
    );
}

/**
 * Ejecuta las comprobaciones disponibles.
 */
export function runAccessibilityTests() {
    return [
        checkDocumentLanguage(),
        checkDocumentTitle(),
        checkImages(),
        checkFormLabels(),
        checkButtons(),
        checkHeadings(),
        checkKeyboardFocus(),
        checkSvgAccessibility(),
        checkLinks(),
        checkReducedMotion()
    ];
}

/**
 * Calcula una comprobación de contraste entre dos colores opacos.
 */
export function testContrast(foreground, background, largeText = false) {
    const ratio = getContrastRatio(foreground, background);
    const threshold = largeText
        ? CONTRAST_THRESHOLD_LARGE
        : CONTRAST_THRESHOLD_NORMAL;

    if (ratio === null) {
        return {
            status: "warning",
            ratio: null,
            threshold,
            message: "No se pudo calcular el contraste."
        };
    }

    return {
        status: ratio >= threshold ? "pass" : "fail",
        ratio: Number(ratio.toFixed(2)),
        threshold,
        message: ratio >= threshold
            ? "Contraste suficiente para el umbral seleccionado."
            : "Contraste inferior al umbral seleccionado."
    };
}

/**
 * Exporta resultados como archivo JSON.
 */
export function exportAccessibilityReport(results) {
    const report = {
        application: "Cursor Lab",
        generatedAt: new Date().toISOString(),
        standard: "WCAG 2.0 AA",
        note: "Informe automático. No constituye una certificación WCAG.",
        summary: {
            total: results.length,
            passed: results.filter((item) => item.status === "pass").length,
            failed: results.filter((item) => item.status === "fail").length,
            warnings: results.filter((item) => item.status === "warning").length
        },
        results
    };

    const blob = new Blob(
        [JSON.stringify(report, null, 2)],
        { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = "cursor-lab-accessibility-report.json";
    anchor.click();

    URL.revokeObjectURL(url);
}

