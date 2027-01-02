# dsh-security-pack

**プロファイルへ導入する前に、プラグインのサプライチェーンを徹底検証します。**

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · コミュニティプラグイン（DeepSeek 公式とは無関係）
<!-- /automd:compat -->

![dsh-security-pack の実ターミナル実行](docs/assets/dsh-security-pack-demo.gif)

*`plugin_vet` がライセンス・SBOM・commit 固定・悪意パターン・データ責任チェックを実行し、5 軸リスクカードを出力する実リプレイ。*

## 概要

`dsh-security-pack` は DeepSeek Harness 向けのセキュリティ監査スキルパックと導入前サプライチェーンゲートを一体化します。8 つの日英／中英 `SKILL.md` 監査スキルがトリアージと修復手順を示し、`provider/` のゼロ依存ツール `plugin_vet` が静的スキャンを実行して 5 軸リスク判定（`PASS` / `WARN` / `FAIL`）を返します。

各検出結果は対応スキル節を直接引用し、自動スクリーニングから人手レビューへシームレスに連携します。

## クイックスタート

### 1. インストール

```sh
dsh plugin --profile <name> add dsh-security-pack
```

### 2. ゲートポリシー設定（任意）

既定では `zh` スキルと `vet.gate.policy: warn` が有効です。CI やインストーラで `FAIL` 時に拒否判定を返すには `deny` を指定します：

```yaml
- id: skill-pack-security
  name: dsh-security-pack
  config:
    language: en
    vet:
      gate:
        policy: deny
```

### 3. サプライチェーン検査を実行

プロファイル再起動後、`plugin_vet` で GitHub `owner/repo` またはローカルディレクトリを検査します：

> `plugin_vet` で `PerryLink/dsh-mask` のサプライチェーンリスクを検査し、引用されたスキルに基づいて確認事項をまとめてください。

## 主な機能

- **8 つのバイリンガル監査スキル**：`security-audit`、`secret-scan`、`dependency-audit`、`supply-chain-review`、`prompt-injection-review`、`threat-model`、`vuln-intel`、`incident-response`。
- **ゼロ依存の導入前スキャナ（`plugin_vet`）**：GitHub tarball またはローカルパスを厳格なタイムアウト・ファイル数・展開バイト予算内で検査し、5 軸（ライセンス・出所・依存・ビルドスクリプト・保守）を 0–100 点で採点。
- **SBOM＆外部脆弱性スキャナ連携**：pnpm/npm/yarn ロックファイルから依存ツリーを抽出し、ローカルの `osv-scanner` / `npm audit` があれば自動採用。
- **不変 commit SHA 固定＆悪意パターン検出**：40 桁 SHA 固定漏れ、インストール時スクリプト、外部送信ドメイン、難読化ペイロードを検出。
- **決定論的データ責任監査**：機密 seam の無ゲート監視、未開示の外部通信先、プロンプトインジェクションを検出し `prompt-injection-review` を引用。
- **検証済み検出ベンチマーク**：38 サンプルで Macro F1 `0.903`、Micro F1 `0.919`、誤検出率 `0.000`。

## 動作原理

![dsh-security-pack のワークフロー](docs/assets/dsh-security-pack-flow-v5-light.svg)

Cordis 起動時に `provider/` が選択言語の 8 スキルを `ctx.skills` へ登録し、`vet.enable` が有効なら `plugin_vet` を `ctx.tools` へ登録します。呼び出し時に静的検査を実行し、`vet.gate.policy` に応じて `PASS` / `WARN` / `FAIL` を返します。

公式の `dsh-plugin-check`（構造・契約検証）と補完関係にあり、サプライチェーンの信頼性を検証します。

## コマンド・ツール・UI

| サーフェス | 種別 | 説明 |
| --- | --- | --- |
| `plugin_vet` | Tool | 導入前サプライチェーン検査（ライセンス / SBOM / commit 固定 / 悪意パターン / データ責任 / 5 軸リスクカード） |
| `skill-pack-security` | Skill Provider | `language` または `skillsDir` に応じて 8 スキルを `ctx.skills` へマウント |
| 8 つの `SKILL.md` スキル | Skills | `security-audit`、`secret-scan`、`dependency-audit`、`supply-chain-review`、`prompt-injection-review`、`threat-model`、`vuln-intel`、`incident-response` |
| 導入前ゲート | Gate Policy | `vet.gate.policy: warn \| deny` で構造化判定を返却 |

## 設定

主要 7 キーを下表に示します。全 14 キーは [docs/configuration.md](docs/configuration.md) を参照してください。

| キー | 既定値 | 説明 |
| --- | --- | --- |
| `language` | `'zh'` | マウントするスキル言語：`zh`（`skills/`）または `en`（`skills-en/`） |
| `skillsDir` | *(未設定)* | 内蔵スキルを上書きする独自スキルディレクトリ |
| `vet.enable` | `true` | `plugin_vet` ツールを登録するか |
| `vet.dataResponsibility` | `true` | 決定論的データ責任監査を有効化するか |
| `vet.externalScanners` | `true` | ローカルの `osv-scanner` / `npm audit` 結果を優先採用するか |
| `vet.gate.policy` | `'warn'` | ゲート方針：`warn` または `deny` |
| `vet.timeoutMs` | `15000` | 1 回あたりの取得・検査タイムアウト（ミリ秒） |

## セキュリティ境界・権限・既知の制限

- **宣言権限**：`files:read` と `network:fetch`（GitHub 検査時の tarball・メタデータ取得のみ）。対象リポジトリ変更や私的データ送信は一切なし。
- **ホストコマンド非介入**：`deny` は拒否判定を返すのみで、`dsh plugin add` を直接フックしません。
- **静的解析範囲**：対象コードは実行しないため、人手レビューの補助として利用します。
- **リソース上限**：ファイル数 800、単一ファイル 256 KiB、総展開 64 MiB の上限を強制。

## 互換性

| 項目 | 要件 |
| --- | --- |
| DeepSeek Harness（`provider/` パッケージ） | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Peer 依存 | `@deepseek-ai/dsh-skill-filesystem`、`@deepseek-ai/dsh-tools` |
| ライフサイクル | トランザクション導入、プロファイル再起動で有効化、`dispose` 対応 |

## 拡張と応用

- **組織独自スキル**：`skillsDir` で社内監査プレイブックを統合可能。
- **CI サプライチェーンゲート**：PR チェックで `vet.gate.policy: deny` を併用。
- **スキル優先順位**：同名は低い rank が優先：`project-dsh 100 < project-agents 200 < custom 300 < user-dsh 400 < user-agents 500`。

## FAQ

### なぜスキャナだけでなくスキルも同梱するのですか？

機械検査と文脈判断・トリアージ指針を組み合わせ、各検出結果を該当スキル節へ結び付けるためです。

### `vet.gate.policy: deny` は `dsh plugin add` を自動停止しますか？

いいえ。構造化された拒否判定を返し、呼び出し側のインストーラや CI が停止を判断します。

### `osv-scanner` や `npm audit` がなくても動作しますか？

はい。ゼロ依存で内蔵 SBOM・静的検査へ自動フォールバックし、ソースを `builtin` と報告します。

### 検査項目や予算を環境ごとに調整できますか？

はい。`vet.dataResponsibility: false` や `vet.timeoutMs`、`vet.maxFindingsPerCheck` で調整できます。

## エコシステムと相互運用

- `dsh-plugin-check` と補完関係にあり、契約検証とサプライチェーン検証を並走可能。
- `dsh-mask` や `dsh-permission-rules` と同一プロファイルで衝突なく併用可能。
- 全プラグイン一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

正規リポジトリ：`PerryLink/dsh-security-pack`。

```sh
pnpm run check
pnpm run check:readmes
cd provider && pnpm test
```

ライセンス：[Apache-2.0](LICENSE)。
