// Serves the TodoMVC demo app (app/todomvc) on http://localhost:3000/todomvc/. No dependencies.
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const PORT = Number(process.env.PORT || 3000);
const ROOT = path.join(__dirname, "app");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css" };

http.createServer((req, res) => {
  let p = decodeURIComponent(String(req.url || "/").split("?")[0]);
  if (p === "/" || p === "/todomvc") { res.writeHead(302, { location: "/todomvc/" }); return res.end(); }
  if (p.endsWith("/")) p += "index.html";
  const file = path.join(ROOT, path.normalize(p));
  if (!file.startsWith(ROOT + path.sep)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, body) => {
    if (err) { res.writeHead(404, { "content-type": "text/plain" }); return res.end("not found"); }
    res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream" });
    res.end(body);
  });
}).listen(PORT, () => console.log(`TodoMVC on http://localhost:${PORT}/todomvc/`));
