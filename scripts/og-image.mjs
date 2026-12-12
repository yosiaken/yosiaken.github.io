// 產生社群分享預覽圖 public/og.png（1200×630）
// 用法：node scripts/og-image.mjs
// 只用英文與數字，避免各機器缺中文字型導致渲染失敗。
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const out = fileURLToPath(new URL('../public/og.png', import.meta.url));

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#fbfaf7"/>
  <g transform="translate(96 150)">
    <rect width="120" height="120" rx="28" fill="#b4532a"/>
    <text x="60" y="88" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="78" font-weight="800" fill="#fff">Y</text>
  </g>
  <text x="96" y="380" font-family="Segoe UI, Arial, sans-serif" font-size="96" font-weight="700" fill="#1f1d1a">Yosia</text>
  <text x="96" y="450" font-family="Segoe UI, Arial, sans-serif" font-size="40" fill="#6b665e">Drupal · Servers · AI agents · Side projects</text>
  <rect x="96" y="500" width="64" height="4" rx="2" fill="#b4532a"/>
  <text x="96" y="556" font-family="Segoe UI, Arial, sans-serif" font-size="30" fill="#6b665e">yosiaken.github.io</text>
  <!-- 右側裝飾：四類 project 的代表色 -->
  <g transform="translate(860 170)">
    <rect x="0" y="0" width="120" height="120" rx="20" fill="#c8506a" fill-opacity=".18"/>
    <rect x="140" y="0" width="120" height="120" rx="20" fill="#2f8f5b" fill-opacity=".18"/>
    <rect x="0" y="140" width="120" height="120" rx="20" fill="#c98a1c" fill-opacity=".2"/>
    <rect x="140" y="140" width="120" height="120" rx="20" fill="#2f6fb8" fill-opacity=".18"/>
    <polyline fill="none" stroke="#c8506a" stroke-width="5" stroke-linecap="round" points="18,86 46,64 72,74 102,38"/>
    <g fill="#2f8f5b"><circle cx="170" cy="60" r="12"/><circle cx="230" cy="60" r="12" fill-opacity=".6"/></g>
    <line x1="182" y1="60" x2="218" y2="60" stroke="#2f8f5b" stroke-width="4"/>
    <g fill="#c98a1c"><rect x="22" y="204" width="16" height="36" rx="3"/><rect x="52" y="184" width="16" height="56" rx="3"/><rect x="82" y="194" width="16" height="46" rx="3"/></g>
    <path d="M200 162c7 12 24 22 24 40a24 24 0 0 1-48 0c0-18 17-28 24-40z" fill="#2f6fb8"/>
  </g>
</svg>`;

await sharp(Buffer.from(svg)).png().toFile(out);
console.log('wrote', out);
