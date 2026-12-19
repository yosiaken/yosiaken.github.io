// 把一篇數據研究的 HTML 印成 PDF，供讀者下載。
// 用法：node scripts/research-pdf.mjs <slug>
// 輸出：public/research/<slug>/<slug>.pdf（用本機的 Edge 或 Chrome，不需另裝套件）
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = 'https://yosiaken.github.io';
const root = fileURLToPath(new URL('../public', import.meta.url));
const slug = process.argv[2];
if (!slug || !/^[\w-]+$/.test(slug)) fail('用法：node scripts/research-pdf.mjs <slug>');
const dir = join(root, 'research', slug);
if (!existsSync(join(dir, 'index.html'))) fail(`找不到 public/research/${slug}/index.html`);

const browser = [
  process.env.BROWSER_PATH,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].find((p) => p && existsSync(p));
if (!browser) fail('找不到 Edge 或 Chrome，請用環境變數 BROWSER_PATH 指定執行檔');

const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.json': 'application/json', '.csv': 'text/csv; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2',
};
// 開臨時伺服器而不用 file://，頁面用 fetch 讀同資料夾的資料檔才讀得到
const server = createServer((req, res) => {
  let file = resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (file !== root && !file.startsWith(root + sep)) return res.writeHead(403).end();
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) return res.writeHead(404).end();
  let body = readFileSync(file);
  // 站內連結換成正式網址，否則 PDF 裡的連結會指到 127.0.0.1
  if (extname(file) === '.html') body = body.toString('utf8').replace(/(<a\b[^>]*?\shref=")\/(?!\/)/g, `$1${SITE}/`);
  res.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' }).end(body);
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));

const out = join(dir, `${slug}.pdf`);
const started = Date.now();
const profile = mkdtempSync(join(tmpdir(), 'research-pdf-'));
const child = spawn(browser, [
  '--headless', '--disable-gpu', '--no-first-run', `--user-data-dir=${profile}`,
  '--no-pdf-header-footer',
  '--virtual-time-budget=10000', // 等圖表畫完
  `--print-to-pdf=${out}`,
  `http://127.0.0.1:${server.address().port}/research/${slug}/`,
], { stdio: 'ignore' });
const timer = setTimeout(() => child.kill(), 60_000);
await new Promise((ok) => { child.on('exit', ok); child.on('error', ok); });
clearTimeout(timer);
server.close();
server.closeAllConnections();
try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch {}

// 看檔案是否真的更新，不只看結束碼
if (!existsSync(out) || statSync(out).mtimeMs < started - 1000) fail('PDF 沒有產生');
console.log(`${out}（${Math.round(statSync(out).size / 1024)} KB）`);

function fail(msg) {
  console.error(msg);
  process.exit(1);
}
