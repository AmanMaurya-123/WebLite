import { test } from "node:test";
import { strict as assert } from "node:assert";

import { tokenize } from "./lexer.js";
import { parse } from "./parser.js";
import { validate } from "./validator.js";
import { generate } from "./generator.js";

// Lexer test
test("recognizes dimensions", () => {
    const tokens = tokenize("padding: 32px;");

    assert.deepEqual(tokens[2], {
        kind: "DIMENSION",
        value: "32px"
    });
});

// Parser test
test("parses nested elements", () => {
    const ast = parse(tokenize(
        'page { container { heading "Hello" {} } }'
    ));

    assert.equal(
        ast.children[0]?.children[0]?.tag,
        "heading"
    );
});

// Syntax error test
test("rejects missing braces", () => {
    assert.throws(() => parse(tokenize("page {")));
});

// Validator tests
test("accepts valid colors", () => {
    const ast = parse(tokenize(
        "page { color: #FF5733; }"
    ));

    assert.deepEqual(validate(ast), []);
});

test("rejects invalid colors", () => {
    const ast = parse(tokenize(
        "page { color: #12; }"
    ));

    assert.ok(validate(ast).length > 0);
});

test("rejects unknown elements", () => {
    const ast = parse(tokenize(
        "page { unknown {} }"
    ));

    assert.ok(validate(ast).length > 0);
});

// Generator tests
test("generates HTML and CSS", () => {
    const ast = parse(tokenize(
        'page { heading "Hello" { color: blue; } }'
    ));

    const result = generate(ast);

    assert.ok(result.html.includes("<h1"));
    assert.ok(result.css.includes("color: blue;"));
});

test("escapes HTML text", () => {
    const ast = parse(tokenize(
        'page { heading "<script>" {} }'
    ));

    const result = generate(ast);

    assert.ok(result.html.includes("&lt;script&gt;"));
});