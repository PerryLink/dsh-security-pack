# dsh-security-pack

**在外掛裝進 profile 之前，先把它的供應鏈底細查清楚。**

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0`（已對齊 `0.4.1-alpha.1` PTC 預設模式：`plugin_vet` 標註唯讀 `isConcurrencySafe`）· Node `^24.22.3 || >=26.13.1` · Apache-2.0 · 社群外掛，與 DeepSeek 官方無關
<!-- /automd:compat -->

![dsh-security-pack 真實終端執行](docs/assets/dsh-security-pack-demo.gif)

*本倉庫一次真實 `plugin_vet` 終端執行的動圖回放：逐行組裝授權條款、SBOM、commit 鎖定、惡意模式與資料責任檢查並輸出五維風險卡。*

## 簡介

`dsh-security-pack` 是面向 DeepSeek Harness 的安全稽核技能包與安裝前供應鏈門禁。它將兩類能力裝進同一個可掛載 bundle：八個中英雙語 `SKILL.md` 稽核技能負責傳授安全評審方法論（分級、脫敏報告與修復排序），`provider/` 註冊的零依賴 `plugin_vet` 工具負責自動執行安裝前靜態掃描並輸出五維加權風險卡（`PASS` / `WARN` / `FAIL`）。

每條自動化發現都會直接指回對應技能章節，形成「自動初篩 → 技能深審 → 門禁放行」的閉環。

## 快速上手

### 1. 安裝

```sh
dsh plugin --profile <name> add dsh-security-pack
```

### 2. 配置門禁策略（可選）

預設啟用 `zh` 技能集與 `vet.gate.policy: warn`。若需要在 `FAIL` 時回傳拒絕判定供安裝器或 CI 阻斷，在 profile patch 中設定 `deny`：

```yaml
- id: skill-pack-security
  name: dsh-security-pack
  config:
    language: zh
    vet:
      gate:
        policy: deny
```

### 3. 執行一次供應鏈審查

重啟目標 profile 後，直接讓 agent 呼叫 `plugin_vet` 審查任意 GitHub `owner/repo` 或本地外掛目錄：

> 請用 `plugin_vet` 檢查 `PerryLink/dsh-mask` 的供應鏈風險，並結合對應安全技能給出覆核建議。

## 核心能力

- **八個雙語安全稽核技能**：涵蓋 `security-audit`、`secret-scan`、`dependency-audit`、`supply-chain-review`、`prompt-injection-review`、`threat-model`、`vuln-intel` 與 `incident-response`，每個主檔不超過 300 行，細節置於 `references/`。
- **零依賴安裝前掃描器（`plugin_vet`）**：一次性拉取 GitHub tarball 或讀取本地路徑（嚴格遵守逾時、`AbortSignal` 與解壓位元組預算），輸出五維風險評分（授權、來源、依賴、建置腳本、維護狀態，每維 0–100 分）。
- **SBOM 與外部漏洞庫協作**：從 pnpm/npm/yarn 鎖檔擷取帶版本的依賴樹；偵測到本機已安裝 `osv-scanner` 或 `npm audit` 時自動採納其漏洞輸出並標註來源（`builtin` / `osv-scanner` / `npm-audit`）。
- **不可變 commit 鎖定與惡意模式偵測**：校驗安裝清單 ref 與 workflow action 是否鎖定 40 位 commit SHA；識別 `preinstall`/`install`/`postinstall` 生命週期腳本、網路回傳網域與混淆載荷。
- **確定性資料責任審查**：檢查敏感 seam（`agent/pre-step`、`tools/pre-execute`、`session/event` 等）的無門控監聽、未揭露的出站端點與提示注入載荷，發現自動指向 `prompt-injection-review`。
- **可驗證檢出基準**：在 `benchmark/RESULTS.md`（38 個樣本：20 惡意 / 18 良性）上達成 Macro F1 `0.903`、Micro F1 `0.919`、誤報率 `0.000`。

## 工作原理

![dsh-security-pack 工作流](docs/assets/dsh-security-pack-flow-v5-light.svg)

`provider/` 在 Cordis 啟動時執行兩件事：透過 `@deepseek-ai/dsh-skill-filesystem` 契約將對應語言的八個技能註冊到 `ctx.skills`，並依 `vet.enable` 向 `ctx.tools` 註冊 `plugin_vet`。呼叫 `plugin_vet` 時，工具在檔案數與解壓位元組預算內跑完靜態檢查，彙整五維評分並依 `vet.gate.policy` 輸出 `PASS` / `WARN` / `FAIL` 判定。

與官方外掛校驗器 `dsh-plugin-check` 職責互補：`dsh-plugin-check` 驗證結構與契約，`plugin_vet` 驗證來源與供應鏈可信度。

## 命令、工具與介面

| 表面 | 類型 | 說明 |
| --- | --- | --- |
| `plugin_vet` | Tool | 安裝前供應鏈掃描（授權 / SBOM / commit 鎖定 / 惡意模式 / 資料責任 / 五維風險卡）；發現直接引用技能章節 |
| `skill-pack-security` | Skill Provider | 依 `language`（`zh` / `en`）或 `skillsDir` 將八個安全技能掛載到 `ctx.skills` |
| 八個 `SKILL.md` 技能 | Skills | `security-audit`、`secret-scan`、`dependency-audit`、`supply-chain-review`、`prompt-injection-review`、`threat-model`、`vuln-intel`、`incident-response` |
| 安裝門禁 | Gate Policy | `vet.gate.policy: warn \| deny` 回傳結構化門禁判定，由安裝器或 CI 決定放行 |

## 配置

以下列出最高頻的 7 個配置鍵；完整 14 個鍵與 YAML 範例見 [docs/configuration.md](docs/configuration.md)。

| 鍵 | 預設值 | 含義 |
| --- | --- | --- |
| `language` | `'zh'` | 掛載的技能語言版本：`zh`（`skills/`）或 `en`（`skills-en/`） |
| `skillsDir` | *(未設定)* | 自訂技能目錄路徑，覆寫內建雙語技能目錄 |
| `vet.enable` | `true` | 是否註冊 `plugin_vet` 工具 |
| `vet.dataResponsibility` | `true` | 是否啟用確定性資料責任審查（敏感 seam、端點揭露、注入載荷） |
| `vet.externalScanners` | `true` | 本機存在 `osv-scanner` 或 `npm audit` 時優先採納其漏洞結果 |
| `vet.gate.policy` | `'warn'` | 門禁策略：`warn`（告警放行）或 `deny`（回傳拒絕判定） |
| `vet.timeoutMs` | `15000` | 單次拉取與掃描逾時預算（毫秒） |

## 安全邊界、權限與已知限制

- **宣告權限**：`files:read`（讀取技能目錄、本地待審包或鎖檔）與 `network:fetch`（僅在掃描 GitHub `owner/repo` 時下載 tarball 與中繼資料）。不寫入目標程式碼庫，不上傳使用者私有資料。
- **不攔截宿主安裝命令**：`vet.gate.policy: deny` 回傳拒絕判定，但不劫持宿主的 `dsh plugin add`，需由上層安裝器或 CI 消費判定。
- **靜態檢查邊界**：`plugin_vet` 不執行目標包程式碼，不能取代人工安全稽核。
- **資源護欄**：內建檔案數（800）、單檔位元組（256 KiB）與解壓總位元組（64 MiB）上限。

## 相容性

| 維度 | 要求 |
| --- | --- |
| DeepSeek Harness（發布包 `provider/`） | `>=0.4.0-rc.1 <0.5.0-0`（已對齊 `0.4.0-rc.1` 與 `0.4.1-alpha.1`） |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| 依賴外掛 | `@deepseek-ai/dsh-skill-filesystem`、`@deepseek-ai/dsh-tools` |
| 生命週期 | 事務式 profile-bundle 安裝，重啟 profile 生效，支援 `dispose` 清理 |

## 擴充與進階

- **自訂組織內部稽核技能**：將 `skillsDir` 指向團隊自維護的 `SKILL.md` 目錄。
- **CI 供應鏈門禁**：在 PR 或發布流水線中呼叫 `plugin_vet` 並設定 `vet.gate.policy: deny`。
- **技能格式相容**：`SKILL.md` frontmatter 相容 Claude Code 技能公共子集，全部內容原創。
- **技能根目錄優先順序**：同層重名時低 rank 勝：`project-dsh 100 < project-agents 200 < custom 300 < user-dsh 400 < user-agents 500`。

## FAQ

### 為什麼同時提供技能包和工具，而不是只做掃描器？

工具擅長穩定執行機械檢查，技能負責傳授誤報分級、脫敏彙報與修復排序方法論，`plugin_vet` 將每條發現指向對應技能章節，兩者互補。

### 開啟 `vet.gate.policy: deny` 後會自動阻斷 `dsh plugin add` 嗎？

不會自動劫持宿主命令。`deny` 會回傳明確拒絕判定與原因，供安裝器或 CI 腳本據此中止安裝。

### 本機沒有安裝 `osv-scanner` 或 `npm audit` 時還能運作嗎？

可以。`plugin_vet` 零外部依賴，會自動回退至內建鎖檔 SBOM 與靜態規則掃描，並標註來源為 `builtin`。

### 發現的誤報或特定部署情境可以調整嗎？

可以。可透過 `vet.dataResponsibility: false` 關閉資料責任審查，或調整 `vet.maxFindingsPerCheck`、`vet.timeoutMs`；完整清單見 [docs/configuration.md](docs/configuration.md)。

## 生態與互操作

- 與 `dsh-plugin-check` 互補：分別覆蓋「外掛契約品質」與「來源供應鏈安全」。
- 與 `dsh-mask`、`dsh-permission-rules` 等安全外掛無衝突，可同 profile 組合使用。
- 完整外掛家族目錄見 [docs/family.md](docs/family.md)。

## 開發與授權條款

唯一主倉庫：`PerryLink/dsh-security-pack`。

```sh
pnpm run check
pnpm run check:readmes
cd provider && pnpm test
```

授權條款：[Apache-2.0](LICENSE)。
