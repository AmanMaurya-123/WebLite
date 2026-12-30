#!/usr/bin/env node
import {
    readFileSync,
    writeFileSync,
    mkdirSync,
    watchFile,
    unwatchFile
} from "node:fs";
import { resolve, join } from "node:path";

import { tokenize } from "./lexer.js";
import { parse } from "./parser.js";
import { generate } from "./generator.js";
import { startPreview } from "./preview.js";

function compile(input: string, output: string): void {
    const source = readFileSync(input, "utf8");

    const tokens = tokenize(source);
    const ast = parse(tokens);
    const result = generate(ast);

    mkdirSync(output, { recursive: true });

    writeFileSync(join(output, "index.html"), result.html);
    writeFileSync(join(output, "styles.css"), result.css);

    console.log("Website generated successfully!");
    console.log("Output:", output);
}

function help(): void {
    console.log(`
WebLite v0.1

Commands:
  build <file>    Generate HTML and CSS
  preview <file>  Generate and preview in browser

Options:
  --out <folder>  Output folder (default: output)
  --port <number> Preview port (default: 4173)
`);
}

function main(): void {
    const [command, input, ...options] = process.argv.slice(2);

    if (!command || command === "help" || command === "--help") {
        help();
        return;
    }

    if (command !== "build" && command !== "preview") {
        throw new Error(`Unknown command: ${command}`);
    }

    if (!input) {
        throw new Error("Please provide a WebLite source file.");
    }

    let output = resolve("output");
    let port = 4173;

    for (let i = 0; i < options.length; i++) {
        const option = options[i];

        if (option === "--out") {
            const folder = options[++i];

            if (!folder) {
                throw new Error("Missing output folder");
            }

            output = resolve(folder);
        } else if (option === "--port") {
            const value = options[++i];
            port = Number(value);

            if (!Number.isInteger(port) ||
                port < 1 || port > 65535) {
                throw new Error("Invalid port");
            }
        } else {
            throw new Error(`Unknown option: ${option}`);
        }
    }

    const sourceFile = resolve(input);

    compile(sourceFile, output);

    if (command === "preview") {
        const server = startPreview(output, port);

        // Rebuild automatically when the source changes
        watchFile(sourceFile, { interval: 500 }, () => {
            try {
                compile(sourceFile, output);
                console.log("Refresh your browser to see changes.");
            } catch (error) {
                console.error("Build error:", error);
            }
        });

        server.on("close", () => {
            unwatchFile(sourceFile);
        });

        server.on("error", error => {
            unwatchFile(sourceFile);
            console.error(error.message);
            process.exitCode = 1;
        });
    }
}

try {
    main();
} catch (error) {
    console.error(
        error instanceof Error ? error.message : error
    );

    process.exitCode = 1;
}