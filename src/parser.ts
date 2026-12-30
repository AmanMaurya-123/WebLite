import type { Token } from "./ast.js";

// AST types
export type Declaration = {
    property: string;
    value: string;
};

export type ElementNode = {
    type: "Element";
    tag: string;
    text?: string;
    styles: Declaration[];
    children: ElementNode[];
};

export type PageNode = {
    type: "Page";
    styles: Declaration[];
    children: ElementNode[];
};

export function parse(tokens: Token[]): PageNode {
    let index = 0;

    function peek(offset = 0): Token | undefined {
        return tokens[index + offset];
    }

    function advance(): Token {
        const token = peek();

        if (!token) {
            throw new Error("Unexpected end of input");
        }

        index++;
        return token;
    }

    function expect(kind: Token["kind"]): Token {
        const token = peek();

        if (!token || token.kind !== kind) {
            throw new Error(
                `Expected ${kind}, but found ${token?.kind ?? "end of input"}`
            );
        }

        return advance();
    }

    function parseValue(): string {
        const token = peek();

        if (!token) {
            throw new Error("Expected a value");
        }

        switch (token.kind) {
            case "IDENTIFIER":
            case "STRING":
            case "NUMBER":
            case "DIMENSION":
            case "HEX":
                return advance().value;

            default:
                throw new Error(
                    `Invalid value: ${token.value}`
                );
        }
    }

    function parseDeclaration(): Declaration {
        const property = expect("IDENTIFIER").value;

        expect("COLON");

        const value = parseValue();

        expect("SEMI");

        return { property, value };
    }

    function parseBlock() {
        const styles: Declaration[] = [];
        const children: ElementNode[] = [];

        expect("LBRACE");

        while (peek()?.kind !== "RBRACE") {
            const token = peek();

            if (!token || token.kind === "EOF") {
                throw new Error("Missing closing brace");
            }

            if (token.kind !== "IDENTIFIER") {
                throw new Error(
                    `Unexpected token: ${token.value}`
                );
            }

            if (peek(1)?.kind === "COLON") {
                styles.push(parseDeclaration());
            } else {
                children.push(parseElement());
            }
        }

        expect("RBRACE");

        return { styles, children };
    }

    function parseElement(): ElementNode {
        const tag = expect("IDENTIFIER").value;

        let text: string | undefined;

        if (peek()?.kind === "STRING") {
            text = advance().value;
        }

        const { styles, children } = parseBlock();

        return {
            type: "Element",
            tag,
            ...(text !== undefined ? { text } : {}),
            styles,
            children
        };
    }

    function parsePage(): PageNode {
        const name = expect("IDENTIFIER").value;

        if (name !== "page") {
            throw new Error("Expected page");
        }

        const { styles, children } = parseBlock();

        return {
            type: "Page",
            styles,
            children
        };
    }

    const ast = parsePage();

    expect("EOF");

    return ast;
}