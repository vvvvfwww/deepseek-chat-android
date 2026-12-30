const http = require("http"), fs = require("fs"), path = require("path"), cp = require("child_process"), { promisify } = require("util");
process.chdir(path.resolve(__dirname, ".."));
const app = path.resolve("gradle-app/app/src/main/assets/public");
const server = http.createServer((req, res) => {
  const name = new URL(req.url, "http://localhost").pathname, file = path.resolve(app, name == "/" ? "index.html" : name.slice(1));
  if (!file.startsWith(app + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.setHeader("Content-Type", { ".html": "text/html; charset=utf-8", ".js": "application/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".mjs": "application/javascript" }[path.extname(file)] || "application/octet-stream");
  fs.createReadStream(file).pipe(res);
});
server.listen(0, "127.0.0.1", async () => {
  try {
    for (let f of ["check-mobile-quality.cjs", "check-interruptions.cjs", "check-character.cjs", "check-flow-release.cjs", "test-math-rendering.mjs", "test-audit-fixes.mjs", "test-welcome-overlap.mjs", "check-370.cjs", "check-ui.cjs", "check-history.cjs"]) {
      try {
        let r = await promisify(cp.execFile)(process.execPath, ["scripts/" + f], { timeout: 5e4, env: { PLAYWRIGHT_MODULE: path.resolve("reference/react-source/node_modules/playwright"), ...process.env, CHAT_PREVIEW_URL: "http://127.0.0.1:" + server.address().port + "/" } });
        console.log(f, r.stdout);
      } catch (e) {
        process.exitCode = 1;
        console.log(f, e.stdout, e.stderr?.slice(-850));
      }
    }
  } finally {
    server.close();
  }
});
