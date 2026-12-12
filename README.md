# yosiaken.github.io

Yosia 的開發者個人首頁：side project、Now、接案導流到 [Yaton Studio](https://yosia.net)。用 [Astro](https://astro.build) 建置，push 到 `master` 後由 GitHub Actions 部署到 GitHub Pages。

## 本機開發

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # 輸出到 dist/
```

## 常改的地方

| 要改什麼 | 檔案 |
|---|---|
| 自我介紹、Now、連結、介面字串（中／英） | `src/site.ts` |
| 新增 side project | 在 `src/content/projects/` 加一個 `<id>.yaml`，欄位見 `src/content.config.ts` |
| 全站配色、字型 | `src/styles/global.css` |
| 社群分享預覽圖 `public/og.png` | 改 `scripts/og-image.mjs` 後執行 `node scripts/og-image.mjs` |

### Project 欄位重點

- `type`：`webtool`｜`automation`｜`agent`｜`dataviz`｜`drupal`，決定封面圖與篩選標籤。
- `featured: true` 上首頁（最多 4 個）。
- `draft: true`：只在 `npm run dev` 顯示，正式站不輸出。
- `status: archived`：照樣顯示，加「已封存」標記。
- `title_en`／`summary_en` 沒填時，英文頁顯示中文。
- `links.demo` 若在 `https://yosiaken.github.io/` 底下（各 project repo 自己的 Pages），建置時會自動列入本站 sitemap；草稿除外。

## 其他

- `mockups/`：風格試做（純 HTML，不會被部署）。正式樣式以 `d-minimal-cards.html` 為準。
- 第一次部署前，要在 GitHub repo 的 **Settings → Pages → Source** 選 **GitHub Actions**。
