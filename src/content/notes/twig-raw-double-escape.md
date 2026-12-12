---
title: Twig 用字串拼 HTML 再 raw，還是會被二次跳脫
summary: "Twig 的 |raw 標記的是那個運算式當下的結果，不是變數本身。把 HTML 拼成字串、raw 之後存進變數，輸出時仍會被 autoescape，畫面上直接看到標籤原始碼。"
lang: zh
date: 2026-09-05
tags: [Drupal, Twig]
---

> **一句話教訓**：`|raw` 標記的是**那個運算式當下的結果**，不是變數本身。把 HTML 拼成字串、`|raw` 後存進變數，等到 `{{ 變數 }}` 輸出時仍會被自動跳脫，畫面上直接看到 `<a href="...">` 的原始碼。要嘛在輸出點才 `|raw`，要嘛乾脆別拼字串，把標籤寫在樣板的輸出位置。

## 適用情境

- Drupal 8–11 的 Twig 樣板（autoescape 預設開啟）。
- 典型場景：在 Views field 樣板裡要「把 A 欄位的連結套到 B 欄位的文字上」，於是想用字串拼出 `<a>` 再輸出。

## 症狀

- 畫面上**直接看到標籤原始碼**：`<a href="/sites/default/files/xxx.pdf" target="_blank">2025 財務報告</a>`。
- 用 DOM 檢查時，`element.querySelector('a')` 回傳 `null`，但 `element.textContent` 裡卻含有 `<a href=`。這是最明確的指紋。
- 不會有任何 PHP error 或 log，樣板「成功」渲染了，只是內容是跳脫過的文字。

## 錯誤寫法

```twig
{%- set content = condition
    ? ('<a href="' ~ href ~ '">' ~ rendered ~ '</a>')|raw
    : field.content -%}
{{ content }}   {# ← 這裡又跳脫了一次 #}
```

`|raw` 在 `set` 當下把字串包成 `Markup`，但經過三元運算和變數指派，安全標記沒有保留到最後的輸出點，`{{ content }}` 依然套用 autoescape。

## 正確寫法

把標籤寫在輸出位置，讓 `{{ field.content }}`（本身就是安全的 render array）自己輸出，前後只補標籤：

```twig
{%- set link_it = href and condition -%}
{%- if link_it %}<a href="{{ href }}" target="_blank">{% endif -%}
{{ field.content }}
{%- if link_it %}</a>{% endif -%}
```

好處不只是避開跳脫問題：`field.content` 維持原本的 render array，Drupal 的 cache metadata 和 `#attached` 都不會因為被 `|render` 壓成字串而遺失。

## 順帶一提：`|render|trim is not empty` 只拿來判斷

判斷欄位空不空時，把 render array 壓成字串是可以的；但壓完的字串不要當成輸出內容，輸出仍然走原本的 `field.content`。
