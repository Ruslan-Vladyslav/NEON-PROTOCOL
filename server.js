import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { exec } from "node:child_process";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BASE_PORT = Number(process.env.PORT || 4173);
const SHOULD_OPEN = process.argv.includes("--open");

const MIME_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".gif": "image/gif",
    ".svg": "image/svg+xml",
    ".wav": "audio/wav",
    ".ogg": "audio/ogg",
    ".mp3": "audio/mpeg",
    ".txt": "text/plain; charset=utf-8"
};

function createAppServer() {
    return http.createServer((req, res) => {
        const reqUrl = new URL(req.url || "/", "http://127.0.0.1");
        let relPath = decodeURIComponent(reqUrl.pathname);
        if (relPath === "/") relPath = "/index.html";

        const safePath = path.normalize(relPath).replace(/^(\.\.[/\\])+/, "");
        const filePath = path.join(__dirname, safePath);

        if (!filePath.startsWith(__dirname)) {
            res.writeHead(403);
            res.end("Forbidden");
            return;
        }

        fs.readFile(filePath, (err, data) => {
            if (err) {
                res.writeHead(err.code === "ENOENT" ? 404 : 500);
                res.end(err.code === "ENOENT" ? "Not found" : "Server error");
                return;
            }
            const ext = path.extname(filePath).toLowerCase();
            res.writeHead(200, {
                "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
                "Cache-Control": "no-cache"
            });
            res.end(data);
        });
    });
}

function startOnPort(port, attemptsLeft = 20) {
    const server = createAppServer();

    server.on("error", (err) => {
        if (err.code === "EADDRINUSE" && attemptsLeft > 0) {
            startOnPort(port + 1, attemptsLeft - 1);
        } else {
            console.error("Failed to start server:", err);
            process.exit(1);
        }
    });

    server.listen(port, () => {
        const url = `http://127.0.0.1:${port}`;
        console.log(`NEON PROTOCOL server running at ${url}`);
        console.log("Press Ctrl+C to stop the server.");

        if (SHOULD_OPEN) {
            exec(`start "" "${url}"`);
        }
    });
}

startOnPort(BASE_PORT);
