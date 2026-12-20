
/**
 * Cursor Lab
 * cursor-utils.js
 *
 * Catálogo CSS, equivalencias Windows y utilidades de cursores.
 */

export const CURSORS = [
    { name: "alias", category: "navigation", description: "Indica que el elemento representa un alias o acceso directo." },
    { name: "all-scroll", category: "drag", description: "Indica que el contenido puede desplazarse en cualquier dirección." },
    { name: "auto", category: "general", description: "El navegador selecciona automáticamente el cursor adecuado." },
    { name: "cell", category: "selection", description: "Indica que una celda o conjunto de celdas puede seleccionarse." },
    { name: "col-resize", category: "resize", description: "Indica que una columna puede redimensionarse horizontalmente." },
    { name: "context-menu", category: "navigation", description: "Indica que existe un menú contextual disponible." },
    { name: "copy", category: "drag", description: "Indica que se puede copiar el elemento arrastrado." },
    { name: "crosshair", category: "selection", description: "Cursor de precisión en forma de cruz." },
    { name: "default", category: "general", description: "Cursor predeterminado del navegador." },
    { name: "e-resize", category: "resize", description: "Indica que se puede redimensionar hacia el este." },
    { name: "ew-resize", category: "resize", description: "Indica que se puede redimensionar horizontalmente." },
    { name: "grab", category: "drag", description: "Indica que un elemento puede agarrarse y arrastrarse." },
    { name: "grabbing", category: "drag", description: "Indica que el elemento está siendo agarrado." },
    { name: "help", category: "navigation", description: "Indica que existe información de ayuda disponible." },
    { name: "move", category: "drag", description: "Indica que el elemento puede moverse." },
    { name: "n-resize", category: "resize", description: "Indica que se puede redimensionar hacia el norte." },
    { name: "ne-resize", category: "resize", description: "Indica que se puede redimensionar hacia el noreste." },
    { name: "nesw-resize", category: "resize", description: "Indica que se puede redimensionar en diagonal noreste-suroeste." },
    { name: "ns-resize", category: "resize", description: "Indica que se puede redimensionar verticalmente." },
    { name: "nw-resize", category: "resize", description: "Indica que se puede redimensionar hacia el noroeste." },
    { name: "nwse-resize", category: "resize", description: "Indica que se puede redimensionar en diagonal noroeste-sureste." },
    { name: "no-drop", category: "drag", description: "Indica que no se permite soltar el elemento." },
    { name: "none", category: "general", description: "Oculta el cursor del sistema sobre el elemento." },
    { name: "not-allowed", category: "status", description: "Indica que la acción no está permitida." },
    { name: "pointer", category: "navigation", description: "Indica un enlace o elemento interactivo." },
    { name: "progress", category: "status", description: "Indica que una operación está en curso y permite interacción." },
    { name: "row-resize", category: "resize", description: "Indica que una fila puede redimensionarse verticalmente." },
    { name: "s-resize", category: "resize", description: "Indica que se puede redimensionar hacia el sur." },
    { name: "se-resize", category: "resize", description: "Indica que se puede redimensionar hacia el sureste." },
    { name: "sw-resize", category: "resize", description: "Indica que se puede redimensionar hacia el suroeste." },
    { name: "text", category: "selection", description: "Indica que se puede seleccionar texto." },
    { name: "w-resize", category: "resize", description: "Indica que se puede redimensionar hacia el oeste." },
    { name: "wait", category: "status", description: "Indica que el programa está ocupado." },
    { name: "zoom-in", category: "zoom", description: "Indica que se puede ampliar el contenido." },
    { name: "zoom-out", category: "zoom", description: "Indica que se puede reducir el contenido." }
];

export const WINDOWS_CURSORS = {
    normal: {
        name: "Normal Select",
        css: "default",
        description: "Puntero habitual para la navegación y selección."
    },
    help: {
        name: "Help Select",
        css: "help",
        description: "Puntero que indica disponibilidad de ayuda."
    },
    working: {
        name: "Working in Background",
        css: "progress",
        description: "Indica que existe una operación en segundo plano."
    },
    busy: {
        name: "Busy",
        css: "wait",
        description: "Indica que el sistema está ocupado."
    },
    precision: {
        name: "Precision Select",
        css: "crosshair",
        description: "Cursor de selección de precisión."
    },
    text: {
        name: "Text Select",
        css: "text",
        description: "Puntero utilizado para seleccionar texto."
    },
    handwriting: {
        name: "Handwriting",
        css: "default",
        description: "Cursor asociado a escritura manual. No tiene una equivalencia CSS estándar exacta."
    },
    unavailable: {
        name: "Unavailable",
        css: "not-allowed",
        description: "Indica que una operación no está disponible."
    },
    vertical: {
        name: "Vertical Resize",
        css: "ns-resize",
        description: "Permite redimensionar verticalmente."
    },
    horizontal: {
        name: "Horizontal Resize",
        css: "ew-resize",
        description: "Permite redimensionar horizontalmente."
    },
    move: {
        name: "Move",
        css: "move",
        description: "Permite mover un objeto."
    },
    alternate: {
        name: "Alternate Select",
        css: "default",
        description: "Puntero alternativo de selección. No tiene equivalencia CSS exacta."
    },
    link: {
        name: "Link Select",
        css: "pointer",
        description: "Puntero utilizado para enlaces."
    }
};

/**
 * Devuelve los cursores compatibles con una búsqueda y categoría.
 */
export function filterCursors(search = "", category = "all") {
    const normalizedSearch = search.trim().toLowerCase();

    return CURSORS.filter((cursor) => {
        const matchesSearch =
            !normalizedSearch ||
            cursor.name.toLowerCase().includes(normalizedSearch) ||
            cursor.description.toLowerCase().includes(normalizedSearch);

        const matchesCategory =
            category === "all" || cursor.category === category;

        return matchesSearch && matchesCategory;
    });
}

/**
 * Comprueba si el navegador reconoce un valor CSS de cursor.
 */
export function supportsCursor(cursor) {
    if (!window.CSS || typeof window.CSS.supports !== "function") {
        return null;
    }

    return window.CSS.supports("cursor", cursor);
}

/**
 * Genera una declaración CSS.
 */
export function getCursorCSS(cursor) {
    return `cursor: ${cursor};`;
}

/**
 * Copia texto al portapapeles.
 */
export async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
    }

    const temporary = document.createElement("textarea");
    temporary.value = text;
    temporary.setAttribute("readonly", "");
    temporary.style.position = "fixed";
    temporary.style.opacity = "0";

    document.body.appendChild(temporary);
    temporary.select();

    const successful = document.execCommand("copy");
    temporary.remove();

    if (!successful) {
        throw new Error("No se pudo copiar el contenido.");
    }

    return true;
}

/**
 * Obtiene una equivalencia Windows.
 */
export function getWindowsCursor(key) {
    return WINDOWS_CURSORS[key] ?? null;
}

/**
 * Prepara un archivo de cursor para su uso mediante CSS.
 *
 * Nota: el navegador decide si soporta el formato.
 * Los archivos ANI no tienen soporte CSS universal.
 */
export function createCustomCursorURL(file) {
    const extension = file.name.split(".").pop()?.toLowerCase();

    if (!["cur", "ani"].includes(extension)) {
        throw new Error("Formato no permitido. Utiliza archivos .cur o .ani.");
    }

    if (file.size === 0) {
        throw new Error("El archivo está vacío.");
    }

    const MAX_FILE_SIZE = 5 * 1024 * 1024;

    if (file.size > MAX_FILE_SIZE) {
        throw new Error("El archivo supera el límite de 5 MB.");
    }

    return URL.createObjectURL(file);
}

/**
 * Libera una URL creada con createObjectURL.
 */
export function revokeCustomCursorURL(url) {
    if (url && url.startsWith("blob:")) {
        URL.revokeObjectURL(url);
    }
}

