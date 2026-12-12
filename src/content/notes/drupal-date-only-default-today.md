---
title: Drupal 純日期欄位的預設值給 today，在台灣會變成昨天
summary: 「僅日期」的 datetime 欄位，表單元件以 UTC 顯示。在 form_alter 用 new DrupalDateTime('today') 當預設值，台灣時間的 00:00 換成 UTC 是前一天，畫面就少一天。
lang: zh
date: 2026-12-11
tags: [Drupal, PHP]
---

> **一句話教訓**：純日期欄位（`datetime_type: date`）的表單元件以 **UTC** 顯示。在 form_alter 給預設值時不要用 `new DrupalDateTime('today')`：那是台灣時間當天 00:00，換成 UTC 是前一天 16:00，畫面上就變成昨天。要先取得「使用者時區的今天日期字串」，再用這個日期在 UTC 建立物件。

## 適用情境

- Drupal 8–11，datetime 欄位的型別設成「僅日期」，表單元件用 `datetime_default`。
- 站台或使用者時區在 UTC 以東（台灣是 UTC+8）。UTC 以西的時區則會在晚上的時段偏到隔天。
- 用 `hook_form_alter` 或 `hook_form_FORM_ID_alter` 替新增表單設「預設今天」。

## 症狀

- 新增表單的日期預設值永遠比今天少一天，例如 12/11 打開表單顯示 `12/10/2026`。
- 編輯既有資料時日期正常，只有程式設的預設值會偏。
- 程式碼長這樣：

```php
$form['field_date']['widget'][0]['value']['#default_value'] = new DrupalDateTime('today');
```

相關關鍵字：`DateTimeWidgetBase`、`#date_timezone`、`DateTimeItemInterface::STORAGE_TIMEZONE`、`DATETIME_TYPE_DATE`、`datetime_default`。

## 原因

在 `DateTimeWidgetBase::formElement()`：「僅日期」型別的欄位為了不做時區換算，會把元件的 `#date_timezone` 設成 `DateTimeItemInterface::STORAGE_TIMEZONE`（UTC）。datetime 元件顯示時會把預設值轉到這個時區，所以台灣 00:00 的 `today` 就被轉成 UTC 的前一天。

確認方式：在頁面上讀 input 的值，再對照伺服器的日期。

```js
document.querySelector('input[name="field_date[0][value][date]"]').value
```

## 解法

先用使用者時區取得今天的日期字串，再用這個日期在 UTC 建立物件。時間放中午，前後各留 12 小時的緩衝：

```php
$today = (new DrupalDateTime('now'))->format('Y-m-d');
$form['field_date']['widget'][0]['value']['#default_value'] = new DrupalDateTime($today . ' 12:00:00', 'UTC');
```

`date('Y-m-d')` 也可以，因為 Drupal 已經把 PHP 預設時區設成使用者時區；用 `DrupalDateTime('now')` 意圖比較清楚。

驗證時要實際存一筆，確認資料庫裡 `field_date_value` 是今天，不要只看畫面。
