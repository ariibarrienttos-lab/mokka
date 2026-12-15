import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".ico": "image/x-icon",
};

function resolveSafe(urlPath) {
  const clean = decodeURIComponent(urlPath.split("?")[0]);
  const rel = clean === "/" ? "index.html" : clean.replace(/^\/+/, "");
  const full = path.resolve(ROOT, rel);
  if (!full.startsWith(ROOT)) return null;
  return full;
}

const server = http.createServer((req, res) => {
  const reqUrl = req.url || "/";
  const pathname = reqUrl.split("?")[0];

  if (pathname === "/api/pedidos" && req.method === "POST") {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("latin1");
      const m = raw.match(/name="pedido"\r\n\r\n([\s\S]*?)\r\n--/);
      let total = 8900;
      try {
        const pedido = JSON.parse(m?.[1] || "{}");
        const entregasPrecio = [0, 1500, 3000, 4000][pedido.entrega] || 0;
        const itemsTotal = Array.isArray(pedido.items)
          ? pedido.items.reduce(
              (s, i) =>
                s +
                (i.producto === "personalizado" ? 10900 : 8900) *
                  (Number(i.cantidad) || 1),
              0,
            )
          : 0;
        if (itemsTotal > 0) total = itemsTotal + entregasPrecio;
      } catch {
        // fallback total
      }
      const id = Math.random().toString(16).slice(2, 14).toUpperCase().padEnd(12, "0");
      const codigo = `MKK-${new Date().getFullYear()}-${id}`;
      res.writeHead(201, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ codigo, total, prueba: true }));
    });
    return;
  }

  if (pathname.startsWith("/api/")) {
    res.writeHead(404, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ error: "Ruta API no disponible en vista previa." }));
    return;
  }

  let filePath = resolveSafe(reqUrl);
  if (!filePath || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    const ext = path.extname(pathname);
    if (ext && ext !== ".html") {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not Found");
      return;
    }
    filePath = path.join(ROOT, "index.html");
  }

  const ext = path.extname(filePath).toLowerCase();
  const type = MIME[ext] || "application/octet-stream";
  res.writeHead(200, {
    "Content-Type": type,
    "Cache-Control": "no-store",
  });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`M★kka static server listening on http://localhost:${PORT}`);
});
