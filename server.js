const http = require("http");
const https = require("https");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");

const WEB_PORT = Number(process.env.WEB_PORT || 3000);
const ADMIN_PORT = Number(process.env.ADMIN_PORT || 3001);
const PROXY_LIVE = process.argv.includes("--proxy") || process.env.PROXY_LIVE === "1";
const BACKEND_URL = process.env.BACKEND_URL || "http://127.0.0.1:8080";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".eot": "application/vnd.ms-fontobject",
  ".mp4": "video/mp4",
  ".pdf": "application/pdf",
};

function safeJoin(rootDir, urlPath) {
  const decoded = decodeURIComponent(urlPath);
  const normalized = path.normalize(decoded).replace(/^(\.\.[/\\])+/, "");
  const full = path.join(rootDir, normalized);
  if (!full.startsWith(rootDir)) return null;
  return full;
}

function proxyRequest(req, res, targetOrigin) {
  const target = new URL(req.url, targetOrigin);
  const client = target.protocol === "https:" ? https : http;
  const opts = {
    hostname: target.hostname,
    port: target.port || (target.protocol === "https:" ? 443 : 80),
    path: target.pathname + target.search,
    method: req.method,
    headers: {
      ...req.headers,
      host: target.host,
    },
  };
  const upstream = client.request(opts, (upRes) => {
    res.writeHead(upRes.statusCode || 502, upRes.headers);
    upRes.pipe(res);
  });
  upstream.on("error", (err) => {
    res.writeHead(502, { "Content-Type": "application/json; charset=utf-8" });
    res.end(
      JSON.stringify({
        error: "Backend unreachable",
        target: targetOrigin,
        message: `Chưa khởi động Backend tại ${targetOrigin}. Hãy chạy 'cd backend && npm start'. (${err.message})`,
      })
    );
  });
  req.pipe(upstream);
}

function createStaticServer(rootDir, liveOrigin, label) {
  return http.createServer((req, res) => {
    try {
      const parsed = new URL(req.url, "http://localhost");
      let pathname = parsed.pathname;

      // Forward /api/* to Local Backend (default) or Live Server (--proxy)
      if (pathname.startsWith("/api/")) {
        return proxyRequest(req, res, PROXY_LIVE ? liveOrigin : BACKEND_URL);
      }

      // Resolve Next.js /_next/image?url=/images/... to local original image
      if (pathname === "/_next/image") {
        const inner = parsed.searchParams.get("url");
        if (inner && inner.startsWith("/")) {
          pathname = inner;
        }
      }

      const candidates = [];
      if (pathname === "/") {
        candidates.push("/index.html");
      } else {
        candidates.push(pathname);
        if (!path.extname(pathname)) {
          candidates.push(pathname.replace(/\/$/, "") + "/index.html");
          candidates.push(pathname.replace(/\/$/, "") + ".html");
        }
      }

      for (const cand of candidates) {
        const filePath = safeJoin(rootDir, cand);
        if (filePath && fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
          const ext = path.extname(filePath).toLowerCase();
          res.writeHead(200, {
            "Content-Type": MIME[ext] || "application/octet-stream",
            "Cache-Control": "no-cache",
          });
          fs.createReadStream(filePath).pipe(res);
          return;
        }
      }

      // Fallback to root index.html for client-side routes
      const fallback = path.join(rootDir, "index.html");
      if (fs.existsSync(fallback)) {
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        fs.createReadStream(fallback).pipe(res);
        return;
      }

      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end(`[${label}] 404 Not Found: ${pathname}`);
    } catch (err) {
      res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Internal Server Error: " + err.message);
    }
  });
}

const webDir = path.join(__dirname, "web");
const adminDir = path.join(__dirname, "admin");

createStaticServer(webDir, "https://gemshealth.com.vn", "WEB").listen(WEB_PORT, "127.0.0.1", () => {
  console.log(`[WEB]   GEMS Health chạy tại:   http://localhost:${WEB_PORT}`);
});

createStaticServer(adminDir, "https://admin.gemshealth.com.vn", "ADMIN").listen(ADMIN_PORT, "127.0.0.1", () => {
  console.log(`[ADMIN] GEMS Admin chạy tại:    http://localhost:${ADMIN_PORT}`);
});

console.log(`Chế độ API Proxy: ${PROXY_LIVE ? "BẬT (chuyển tiếp /api/* về server thật)" : "TẮT (100% Offline Frontend)"}`);
console.log("Nhấn Ctrl+C để dừng máy chủ.");
