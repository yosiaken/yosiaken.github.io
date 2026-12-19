import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// 每個 side project 一個 YAML 檔：src/content/projects/<id>.yaml
const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '*.{yaml,yml}' }),
  schema: z.object({
    title: z.string(),
    title_en: z.string().optional(),
    summary: z.string(),
    summary_en: z.string().optional(),
    // webtool：可直接玩的網頁工具｜automation：自動化｜agent：AI agent｜dataviz：資料視覺化｜drupal：Drupal 模組／開發工具
    type: z.enum(['webtool', 'automation', 'agent', 'dataviz', 'drupal']),
    // archived 也照樣顯示，只是加上「已封存」標記
    status: z.enum(['active', 'maintained', 'archived']).default('active'),
    // 上首頁精選
    featured: z.boolean().default(false),
    // 草稿：本機開發時顯示（帶「草稿」標記），正式建置不輸出
    draft: z.boolean().default(false),
    // 排序用，越新越前面
    date: z.coerce.date(),
    links: z
      .object({
        demo: z.string().url().optional(),
        repo: z.string().url().optional(),
        writeup: z.string().optional(),
      })
      .default({}),
  }),
});

// 技術筆記：src/content/notes/<slug>.md，檔名就是網址 /notes/<slug>/。
// 文章單語：lang 標示文章語言，兩個語系的列表都會列出並標示語言。
const notes = defineCollection({
  loader: glob({ base: './src/content/notes', pattern: '*.md' }),
  schema: z.object({
    title: z.string(),
    // 列表、meta description、RSS 用的一兩句摘要
    summary: z.string(),
    lang: z.enum(['zh', 'en']).default('zh'),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

// 議題數據研究：每篇是一份獨立 HTML，放 public/research/<slug>/index.html（原樣輸出）；
// 這裡的 src/content/research/<slug>.yaml 只記列表要用的資料，檔名要和資料夾同名。
const research = defineCollection({
  loader: glob({ base: './src/content/research', pattern: '*.{yaml,yml}' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    lang: z.enum(['zh', 'en']).default('zh'),
    date: z.coerce.date(),
    // false：不列在首頁、列表與 sitemap，但網址照樣公開，repo 裡也看得到，不是保密
    listed: z.boolean().default(true),
  }),
});

export const collections = { projects, notes, research };
