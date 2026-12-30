import type {
    PageNode,
    ElementNode,
    Declaration
} from "./parser.js";

const allowedElements = new Set([
    "container",
    "heading",
    "paragraph",
    "text",
    "button",
    "section",
    "card",
    "header",
    "footer",
    "main"
]);

const allowedProperties = new Set([
    "color",
    "background",
    "background-color",
    "font-size",
    "font-weight",
    "font-family",
    "width",
    "height",
    "padding",
    "margin",
    "border-radius",
    "text-align",
    "display",
    "gap",
    "opacity"
]);

export function validate(ast: PageNode): string[] {
    const errors: string[] = [];

    function validateStyle(style: Declaration): void {
        const { property, value } = style;

        if (!allowedProperties.has(property)) {
            errors.push(`Unknown property: ${property}`);
            return;
        }

        if (value.trim() === "" || /[;{}<>]/.test(value)) {
            errors.push(`Invalid value for ${property}`);
            return;
        }

        if (value.startsWith("#")) {
            const validHex =
                /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

            if (!validHex.test(value)) {
                errors.push(`Invalid hex color: ${value}`);
            }
        }

        if (property === "opacity") {
            const number = Number(value);

            if (!Number.isFinite(number) ||
                number < 0 || number > 1) {
                errors.push("Opacity must be between 0 and 1");
            }
        }
    }

    function validateElement(element: ElementNode): void {
        if (!allowedElements.has(element.tag)) {
            errors.push(
                `Unknown element: ${element.tag}`
            );
        }

        for (const style of element.styles) {
            validateStyle(style);
        }

        for (const child of element.children) {
            validateElement(child);
        }
    }

    for (const style of ast.styles) {
        validateStyle(style);
    }

    for (const child of ast.children) {
        validateElement(child);
    }

    return errors;
}