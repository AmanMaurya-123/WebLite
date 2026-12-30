import type {
    PageNode,
    ElementNode,
    Declaration
} from "./parser.js";

import { validate } from "./validator.js";

export type GeneratedOutput = {
    html: string;
    css: string;
};

// Convert WebLite tags into HTML tags
function getTagName(tag: string): string {
    switch (tag) {
        case "heading":
            return "h1";
        case "container":
        case "card":
            return "div";
        case "paragraph":
            return "p";
        case "text":
            return "span";
        case "button":
        case "section":
        case "header":
        case "footer":
        case "main":
            return tag;
        default:
            throw new Error(`Unknown element: ${tag}`);
    }
}

// Prevent ordinary text from becoming HTML code
function escapeHTML(text: string): string {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

// Convert declarations into CSS
function generateStyles(
    styles: Declaration[]
): string {
    return styles.map(style => {
        // Keep v0.1 CSS values deliberately simple
        if (!/^[a-zA-Z0-9 #%,._+"'\-]+$/.test(style.value)) {
            throw new Error(
                `Unsupported CSS value: ${style.value}`
            );
        }

        return `    ${style.property}: ${style.value};`;
    }).join("\n");
}

export function generate(ast: PageNode): GeneratedOutput {
    const errors = validate(ast);

    if (errors.length > 0) {
        throw new Error(errors.join("\n"));
    }

    const cssRules: string[] = [];
    let classCounter = 0;

    // Generate CSS for a selector
    function addRule(
        selector: string,
        styles: Declaration[]
    ): void {
        if (styles.length === 0) {
            return;
        }

        cssRules.push(
            `${selector} {\n${generateStyles(styles)}\n}`
        );
    }

    // Generate HTML for an element and its children
    function generateElement(
        element: ElementNode
    ): string {
        const tag = getTagName(element.tag);
        const className = `wl-${++classCounter}`;

        addRule(`.${className}`, element.styles);

        const text = escapeHTML(element.text ?? "");

        const children = element.children
            .map(child => generateElement(child))
            .join("\n");

        return `<${tag} class="${className}">${text}${children}</${tag}>`;
    }

    // Generate page-level styles
    addRule("body", ast.styles);

    const content = ast.children
        .map(element => generateElement(element))
        .join("\n");

    // Create the complete HTML document
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>WebLite Page</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body>
${content}
</body>
</html>`;

    return {
        html,
        css: cssRules.join("\n\n")
    };
}