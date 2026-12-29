import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const ROOT = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const OUTPUT = path.join(ROOT, "assets", "documents", "jaewoo-lee-portfolio.pdf");
const OUTPUT_REL = "assets/documents/jaewoo-lee-portfolio.pdf";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".pdf": "application/pdf",
};

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  process.env.PUPPETEER_EXECUTABLE_PATH,
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/google-chrome-stable",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].filter(Boolean);

function findChrome() {
  const found = CHROME_CANDIDATES.find((candidate) => fs.existsSync(candidate));
  if (!found) {
    throw new Error(
      "Chrome을 찾지 못했습니다. CHROME_PATH 환경 변수에 Chrome 실행 파일 경로를 지정해 주세요.",
    );
  }
  return found;
}

const FOOTER_TEMPLATE = `
<div style="width:100%; padding:0 14mm; box-sizing:border-box; font-family:'Malgun Gothic','Noto Sans CJK KR','Noto Sans KR',sans-serif; font-size:8px; line-height:1.4; color:#5b6459; display:flex; justify-content:space-between; align-items:center;">
  <span>이재우, 포트폴리오</span>
  <span><span class="pageNumber"></span> / <span class="totalPages"></span></span>
</div>`;

function startServer() {
  const server = http.createServer((request, response) => {
    let pathname;
    try {
      pathname = decodeURIComponent(new URL(request.url || "/", "http://127.0.0.1").pathname);
    } catch {
      response.writeHead(400);
      response.end("Bad request");
      return;
    }
    const relative = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
    const filePath = path.resolve(ROOT, relative);
    if (filePath !== ROOT && !filePath.startsWith(ROOT + path.sep)) {
      response.writeHead(403);
      response.end("Forbidden");
      return;
    }
    fs.readFile(filePath, (error, data) => {
      if (error) {
        response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
        response.end("Not found");
        return;
      }
      response.writeHead(200, {
        "content-type": MIME[path.extname(filePath).toLowerCase()] || "application/octet-stream",
        "cache-control": "no-store",
      });
      response.end(data);
    });
  });

  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      resolve({ server, origin: `http://127.0.0.1:${address.port}` });
    });
  });
}

async function waitForPrintContent(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    const pending = [...document.images].filter((image) => !image.complete);
    await Promise.all(
      pending.map(
        (image) =>
          new Promise((resolve) => {
            image.addEventListener("load", resolve, { once: true });
            image.addEventListener("error", resolve, { once: true });
          }),
      ),
    );
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
}

async function buildPdf() {
  const chromePath = findChrome();
  fs.mkdirSync(path.dirname(OUTPUT), { recursive: true });
  const { server, origin } = await startServer();
  let browser;
  try {
    browser = await puppeteer.launch({
      executablePath: chromePath,
      headless: true,
      args: ["--no-sandbox", "--disable-gpu", "--font-render-hinting=none"],
    });
    const page = await browser.newPage();
    page.on("pageerror", (error) => console.error(`[build:pdf] page error: ${error.message}`));
    page.on("requestfailed", (request) => {
      console.error(`[build:pdf] request failed: ${request.url()} (${request.failure()?.errorText})`);
    });

    await page.goto(origin, { waitUntil: "networkidle2", timeout: 90_000 });
    await page.emulateMediaType("print");
    await page.evaluate(() => {
      document.querySelectorAll("details").forEach((details) => {
        details.open = true;
      });
    });
    await waitForPrintContent(page);

    const before = fs.existsSync(OUTPUT) ? fs.statSync(OUTPUT).size : 0;
    await page.pdf({
      path: OUTPUT,
      printBackground: true,
      preferCSSPageSize: true,
      displayHeaderFooter: true,
      headerTemplate: "<span></span>",
      footerTemplate: FOOTER_TEMPLATE,
      outline: true,
      tagged: true,
    });

    const pdf = fs.readFileSync(OUTPUT);
    const pageCount = (pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length;
    if (!pdf.length || pageCount < 1) {
      throw new Error("PDF가 비어 있거나 페이지를 읽을 수 없습니다.");
    }
    const kb = Math.round(pdf.length / 1024);
    const change = before === pdf.length ? "same size as previous" : before ? `previous ${Math.round(before / 1024)} KB` : "new file";
    console.log(`[build:pdf] wrote ${OUTPUT_REL}: ${pageCount} pages, ${kb} KB (${change})`);
  } finally {
    if (browser) await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
}

buildPdf().catch((error) => {
  console.error(`[build:pdf] failed: ${error.message}`);
  process.exitCode = 1;
});
