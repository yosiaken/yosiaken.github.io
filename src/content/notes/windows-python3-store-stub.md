---
title: Windows 的 python3 是 Store stub，會靜默失敗
summary: 在 Windows 上跑 python3 什麼都沒發生、exit code 49，不是腳本壞了，而是 python3 根本不是 Python。檢查工具這樣「失敗」時，看起來跟「檢查通過」一模一樣。
lang: zh
date: 2026-08-30
tags: [Windows, Python]
---

> **一句話教訓**：Windows 上跑 `python3 xxx.py` 什麼都沒發生（不報錯、不輸出、exit code 49），不是腳本壞了，是 `python3` 根本不是 Python，而是 Microsoft Store 的重導 stub。Windows 側一律用 `python`。
>
> 更通用的一句：`command -v` 找得到、執行也不報錯，不等於那是你要的程式。驗證一個指令能不能用，要看它有沒有產出預期的輸出，不能只看它有沒有爆。

## 適用情境

- Windows 開發機（Git Bash、PowerShell、cmd 都一樣），沒特別設定過「應用程式執行別名」。
- 寫跨平台的腳本、CI 或文件時，指令寫成 `python3`。
- 最危險的情境：**腳本本身是檢查工具**（lint、驗證、測試）。它靜默失敗的樣子，跟「檢查通過、沒有問題」長得一模一樣。

同一台機器上的 WSL 恰好相反：Ubuntu 等發行版只有 `python3`，沒有 `python`。所以 Windows 要 `python`、WSL 要 `python3`，同一條指令兩側不可能通用，跨環境的文件得分開寫。

## 症狀

執行後完全沒有輸出，結束碼 49：

```
$ python3 -V
（無任何輸出）
$ echo $?
49
```

追下去會看到它是個 symlink，指向 App Installer：

```
$ ls -la /c/Users/<user>/AppData/Local/Microsoft/WindowsApps/python3.exe
python3.exe -> C:\Program Files\WindowsApps\Microsoft.DesktopAppInstaller_<版本>_x64__8wekyb3d8bbwe\AppInstallerPythonRedirector.exe
```

PowerShell 下也看得到：

```powershell
(Get-Command python3).Source
# C:\Users\<user>\AppData\Local\Microsoft\WindowsApps\python3.exe
```

辨識特徵：`python` 正常但 `python3` 無聲。如果兩個都無聲，那是另一回事（PATH 或安裝問題）。

## 原因

Windows 10/11 內建「應用程式執行別名」（App execution aliases），預設把 `python.exe` 與 `python3.exe` 指向一個 stub。沒裝 Python 時執行它，會開啟 Microsoft Store 的 Python 頁面，用意是引導安裝。

問題出在**從官網 installer 或解壓縮安裝 Python 之後**：`python` 會被真正的安裝路徑蓋過（它在 PATH 比較前面），但 `python3` 這個別名常常留著。於是機器上明明裝了好幾版 Python，`python3` 還是指向 stub。

在非互動情境（腳本、CI、agent 呼叫）下，stub 不會開 Store，就只是安靜地退出。

## 解法

先確認是不是這個問題：

```bash
command -v python python3
python -V        # 有版本號
python3 -V       # 無輸出 → 就是這個情況
```

**解法一（建議）：Windows 側的文件與腳本改用 `python`。** 不必動系統設定，也不影響其他工具。

| 環境 | 指令 |
|---|---|
| Windows | `python scripts/foo.py` |
| WSL／Linux／macOS | `python3 scripts/foo.py` |

**解法二：關掉別名。** 「設定 → 應用程式 → 進階應用程式設定 → 應用程式執行別名」，把 `python.exe`／`python3.exe` 關掉。缺點是改了系統設定，換機器要重做。

**解法三：用 `py` launcher。** 官方安裝會附帶，能指定版本，多版本並存時最穩：

```bash
py -0p          # 列出所有已安裝版本與路徑
py -3.11 foo.py # 指定版本執行
```

## 別只靠 exit code 判斷腳本有沒有跑到

這個坑最惡劣的地方是它偽裝成成功。如果在 CI 或 agent 流程裡呼叫檢查工具，加一道「確認真的有輸出」的防線：

```bash
out=$(python scripts/lint.py)
[ -z "$out" ] && { echo "lint 沒有產生輸出，可能根本沒跑到"; exit 1; }
echo "$out"
```

## 順帶一提：Windows console 的中文輸出會變亂碼

同一類「在 Windows 側靜默降級」的問題。Python 腳本 `print()` 中文時，Windows console 預設是 cp950（繁中）或 cp936（簡中），輸出會變亂碼，讓人以為腳本壞了。讀檔時指定 `encoding="utf-8"` 救不了輸出端。

在腳本開頭補上：

```python
import sys
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")
```

`reconfigure` 需要 Python 3.7 以上，所以用 `hasattr` 保護。
