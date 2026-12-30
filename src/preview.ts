import { createServer } from "node:http";
import { readFile } from "node:fs";
import { join } from "node:path";

export function startPreview(
    output: string,
    port = 4173
) {
    const server = createServer((request, response) => {
        const path = request.url?.split("?")[0];

        if (request.method !== "GET" &&
            request.method !== "HEAD") {
            response.writeHead(405);
            response.end("Method not allowed");
            return;
        }

        let filename: string;
        let contentType: string;

        switch (path) {
            case "/":
            case "/index.html":
                filename = "index.html";
                contentType = "text/html; charset=utf-8";
                break;

            case "/styles.css":
                filename = "styles.css";
                contentType = "text/css; charset=utf-8";
                break;

            default:
                response.writeHead(404);
                response.end("Not found");
                return;
        }

        readFile(join(output, filename), (error, data) => {
            if (error) {
                response.writeHead(500);
                response.end("Unable to read generated file");
                return;
            }

            response.writeHead(200, {
                "Content-Type": contentType,
                "Cache-Control": "no-store",
                "X-Content-Type-Options": "nosniff",
                "Content-Security-Policy":
                    "default-src 'none'; style-src 'self'; base-uri 'none'; form-action 'none'"
            });

            response.end(
                request.method === "HEAD" ? undefined : data
            );
        });
    });

    server.listen(port, "127.0.0.1", () => {
        console.log(`Preview: http://127.0.0.1:${port}`);
        console.log("Press Ctrl+C to stop.");
    });

    return server;
}