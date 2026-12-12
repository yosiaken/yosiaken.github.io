// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readdirSync, readFileSync } from 'node:fs';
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

// 使用者站（<帳號>.github.io）不需要設定 base
export default defineConfig({
  site: SITE,
  integrations: [
    // 產生 /sitemap-index.xml，並為中英對應頁標上 hreflang
    sitemap({
      i18n: {
        defaultLocale: 'zh',
        locales: { zh: 'zh-Hant', en: 'en' },
      },
      customPages: projectPages(),
    }),
  ],
});
