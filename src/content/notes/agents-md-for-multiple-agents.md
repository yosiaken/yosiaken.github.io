---
title: 多家 AI agent 共用一份指引檔：Claude Code、Gemini CLI、Antigravity、Codex 各讀哪個檔
summary: 想讓不同家的 agent 遵守同一份專案規範，正本取名 AGENTS.md、CLAUDE.md 只留一行匯入，Gemini CLI 另外要改設定。驗證時一定要真的開 session 問，不要從文件推論。
lang: zh
date: 2026-12-08
tags: [AI agent, Claude Code, Gemini, Codex]
---

> **一句話教訓**：要讓多家 agent 遵守同一份規範，**正本取名 `AGENTS.md`**，`CLAUDE.md` 只寫一行 `@AGENTS.md`；Gemini CLI 要在 `settings.json` 加 `context.fileName: ["GEMINI.md", "AGENTS.md"]`，否則它不讀 `AGENTS.md`。驗證一定要真的開 session 問它，不要從執行檔字串或文件推論它讀哪個檔，我就推論錯過一次。

## 適用情境

- 同一個專案或知識庫，要給 Claude Code、Gemini（Gemini CLI／Antigravity）、OpenAI Codex 共用。
- 想讓某個 agent「不論在哪個專案開 session 都知道某件事」，要找它的全域指引檔放在哪。
- 實測版本（2026-12，Windows 11 與 WSL）：gemini-cli 0.47–0.49、Antigravity CLI `agy`、codex 0.174。

## 常見症狀

- 在只有 `AGENTS.md` 的資料夾開 Gemini CLI，它完全不知道裡面的規範（預設只找 `GEMINI.md`）。
- 規範檔叫 `CLAUDE.md`，就得在每份別家 agent 的指引裡另外解釋「檔名雖然叫 CLAUDE.md，但你也要遵守」。
- Gemini CLI 讀不到啟動目錄以外的檔案，要加 `context.includeDirectories`。
- Antigravity 的執行檔字串寫 Global Configuration 在 `~/.gemini/config/`，**但實測它也把 `~/.gemini/GEMINI.md` 當全域規則載入**（標記為 `user_global`）。光看字串會推論錯。

## 各工具讀哪個檔

| 工具 | 全域（每個 session 都載入） | 專案／目錄層 | 確認方式 |
|---|---|---|---|
| Claude Code | `~/.claude/CLAUDE.md` | `CLAUDE.md`，支援 `@檔名` 匯入 | 官方行為，長期使用 |
| Gemini CLI | `~/.gemini/GEMINI.md` | 預設只讀 `GEMINI.md`；`settings.json` 的 `context.fileName` 可設字串或陣列 | 原始碼的設定 schema，未實測 |
| Antigravity（`agy` CLI／IDE） | `~/.gemini/GEMINI.md`（實測，標記 `user_global`） | 從啟動目錄往上找 `GEMINI.md`、`AGENTS.md`、`.agents/rules/*.md` | `agy -p` 實測 |
| Codex | `~/.codex/AGENTS.md` | `AGENTS.md`（另有 `AGENTS.override.md`） | 執行檔字串，未實測 |

Gemini CLI 的設定要加兩項：

```json
"context": {
  "includeDirectories": ["D:\\path\\to\\shared-notes"],
  "fileName": ["GEMINI.md", "AGENTS.md"]
}
```

`fileName` 改成陣列後，全域也會去 `~/.gemini/` 找這幾個檔名，原本的 `~/.gemini/GEMINI.md` 照樣載入。

## 檔案結構

```
AGENTS.md    ← 規範本體
CLAUDE.md    ← 只有一行：@AGENTS.md
```

不要另建 `GEMINI.md` 副本，多一份就多一個會漂移的地方。

## 怎麼驗證 agent 真的讀到了

叫 agent **不用工具、不讀檔**，只根據 session 開始時載入的規則回答，並要求「沒有就說沒有，不要猜」：

```powershell
cd 某個無關的資料夾
agy -p "不要使用任何工具，也不要讀檔，只根據 session 開始時已載入的規則回答：1) 有沒有提到 XXX？ 2) 你載入的規則來自哪些檔案路徑。沒有就說沒有。" --mode plan --print-timeout 220s
```

- 在無關的資料夾問：驗證全域檔。
- 在專案資料夾問規範裡的某條細節：驗證專案層的 `AGENTS.md` 有沒有載入。Antigravity 會回 `RULE[...\AGENTS.md]` 這種來源標記，一眼就看得出來。
- WSL 側一樣：`wsl -u root -- bash -lc 'cd /tmp && agy -p "..."'`。

在 Git Bash 呼叫 `wsl.exe` 並傳 `/mnt/...` 路徑時，前面要加 `MSYS_NO_PATHCONV=1`。不加的話，Git Bash 會把路徑改寫成 `C:/Program Files/Git/mnt/...`。
