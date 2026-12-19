# yosiaken.github.io

Yosia 的個人首頁：side project、技術筆記與近況。→ **https://yosiaken.github.io/**

用 [Astro](https://astro.build) 建置，push 到 `master` 後由 GitHub Actions 自動部署到 GitHub Pages。

## 維護筆記

- 自我介紹、Now、連結、介面文字（中／英）：`src/site.ts`
- 新增 side project：在 `src/content/projects/` 加一個 `<id>.yaml`，欄位見 `src/content.config.ts`
- 新增筆記：在 `src/content/notes/` 加一個 `<slug>.md`（檔名就是網址 `/notes/<slug>/`），frontmatter 見 `src/content.config.ts`；RSS 在 `/rss.xml`
- 新增數據研究：
  1. 複製 `templates/research.html` 到 `public/research/<slug>/index.html`，換掉【】；圖片與資料檔放同一個資料夾
  2. 加 `src/content/research/<slug>.yaml`（`title`、`summary`、`date`，可選 `lang`、`listed`）；兩邊缺一個，建置會失敗
  3. 要提供 PDF 就在定稿後跑 `node scripts/research-pdf.mjs <slug>`，產出 `<slug>.pdf`；之後改了 HTML 要重跑
- `draft: true` 的 project 與筆記只在 `npm run dev` 顯示，正式站不輸出
- 本機預覽 `npm run dev`，上線前 `npm run build` 確認能建置

## 授權

程式碼歡迎參考；網站上的文字、圖片與個人介紹是個人內容，請勿直接複製使用。
