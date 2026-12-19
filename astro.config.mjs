// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { parse } from 'yaml';

const SITE = 'https://yosiaken.github.io';

// 掛在本網域底下的 side project（例如 /twelection2026/）是各自 repo 部署的，
// 不在這個專案的建置範圍內。這裡讀 project 資料檔，把 demo 網址在本網域底下、
// 且不是草稿的頁面一併列進 sitemap。
function projectPages() {
  const dir = new URL('./src/content/projects/', import.meta.url);
  return readdirSync(dir)
    .filter((f) => /\.ya?ml$/.test(f))
    .map((f) => parse(readFileSync(new URL(f, dir), 'utf8')))
    .filter((p) => p && !p.draft && typeof p.links?.demo === 'string' && p.links.demo.startsWith(SITE + '/'))
    .map((p) => p.links.demo);
}

// 數據研究：public/research/<slug>/index.html 是原樣輸出的 HTML，sitemap 外掛看不到，要自己列。
// 順便檢查資料檔與 HTML 是否成對，少一邊就讓建置失敗，避免列表連到 404 或漏列。
function researchPages() {
  const metaDir = new URL('./src/content/research/', import.meta.url);
  const htmlDir = new URL('./public/research/', import.meta.url);
  const metas = existsSync(metaDir) ? readdirSync(metaDir).filter((f) => /\.ya?ml$/.test(f)) : [];
  const slugs = metas.map((f) => f.replace(/\.ya?ml$/, ''));
  const folders = existsSync(htmlDir)
    ? readdirSync(htmlDir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)
    : [];
  for (const slug of slugs) {
    if (!existsSync(new URL(`${slug}/index.html`, htmlDir))) throw new Error(`缺少 public/research/${slug}/index.html`);
  }
  for (const name of folders) {
    if (!slugs.includes(name)) throw new Error(`缺少 src/content/research/${name}.yaml`);
  }
  return metas
    .filter((f) => parse(readFileSync(new URL(f, metaDir), 'utf8'))?.listed !== false)
    .map((f) => `${SITE}/research/${f.replace(/\.ya?ml$/, '')}/`);
}
const research = researchPages();

// dev server 不會替 public/ 的資料夾網址補 index.html（GitHub Pages 會），這裡補上，本機才點得開
const researchDevIndex = {
  name: 'research-dev-index',
  configureServer(/** @type {import('vite').ViteDevServer} */ server) {
    server.middlewares.use((req, _res, next) => {
      const m = /^\/research\/([^/?]+)\/(\?.*)?$/.exec(req.url ?? '');
      if (m) req.url = `/research/${m[1]}/index.html${m[2] ?? ''}`;
      next();
    });
  },
};

// 使用者站（<帳號>.github.io）不需要設定 base
export default defineConfig({
  site: SITE,
  vite: { plugins: [researchDevIndex] },
  integrations: [
    // 產生 /sitemap-index.xml，並為中英對應頁標上 hreflang
    sitemap({
      i18n: {
        defaultLocale: 'zh',
        locales: { zh: 'zh-Hant', en: 'en' },
      },
      customPages: [...projectPages(), ...research],
      // 還沒有研究時，空的列表頁不進 sitemap
      filter: (page) => research.length > 0 || !/\/research\/$/.test(page),
    }),
  ],
});
