// Production server for the user app (TanStack Start SSR build).
// `vite build` writes dist/client (static files) and dist/server/server.js
// (a fetch handler). This serves the static files and sends everything else
// to the handler. Node built-ins only, so no extra dependency.
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize, sep } from "node:path";
import { Readable } from "node:stream";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("./dist/", import.meta.url));
const clientDir = join(root, "client");
const port = Number(process.env.PORT ?? 80);

const { default: handler } = await import(
  pathToFileURL(join(root, "server", "server.js")).href
);

const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".txt": "text/plain; charset=utf-8",
  ".lottie": "application/zip",
};

async function tryStatic(req, res, pathname) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    return false;
  }
  let file;
  try {
    file = normalize(join(clientDir, decodeURIComponent(pathname)));
  } catch {
    return false;
  }
  if (!file.startsWith(clientDir + sep)) {
    return false;
  }
  const info = await stat(file).catch(() => null);
  if (!info?.isFile()) {
    return false;
  }
  res.writeHead(200, {
    "Content-Type": types[extname(file)] ?? "application/octet-stream",
    "Content-Length": info.size,
    "Cache-Control": pathname.startsWith("/assets/")
      ? "public, max-age=31536000, immutable"
      : "public, max-age=3600",
  });
  if (req.method === "HEAD") {
    res.end();
  } else {
    createReadStream(file).pipe(res);
  }
  return true;
}

createServer(async (req, res) => {
  try {
    const host = req.headers.host ?? "localhost";
    const proto = req.headers["x-forwarded-proto"] ?? "http";
    const url = new URL(req.url ?? "/", `${proto}://${host}`);

    if (await tryStatic(req, res, url.pathname)) {
      return;
    }

    const hasBody = req.method !== "GET" && req.method !== "HEAD";
    const response = await handler.fetch(
      new Request(url, {
        method: req.method,
        headers: req.headers,
        body: hasBody ? Readable.toWeb(req) : undefined,
        duplex: hasBody ? "half" : undefined,
      })
    );

    const headers = {};
    for (const [key, value] of response.headers) {
      if (key !== "set-cookie") {
        headers[key] = value;
      }
    }
    const cookies = response.headers.getSetCookie();
    if (cookies.length > 0) {
      headers["set-cookie"] = cookies;
    }
    res.writeHead(response.status, headers);
    if (response.body && req.method !== "HEAD") {
      Readable.fromWeb(response.body).pipe(res);
    } else {
      res.end();
    }
  } catch (error) {
    console.error(error);
    if (!res.headersSent) {
      res.writeHead(500, { "Content-Type": "text/plain" });
    }
    res.end("Internal Server Error");
  }
}).listen(port, () => {
  console.log(`user app listening on :${port}`);
});
