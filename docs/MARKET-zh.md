# 插件安全体检包 (`dsh-security-pack`)

**一句说明**：在插件进入 DeepSeek Harness Profile 之前查清供应链底细——打包 8 套中英双语安全审计 `SKILL.md` 技能与零依赖 `plugin_vet` 安装前门禁工具，输出五维风险卡（`PASS` / `WARN` / `FAIL`）。

![dsh-security-pack 真实终端运行](assets/dsh-security-pack-demo.gif)

## 核心能力

- **8 套中英安全审计技能**：覆盖 `security-audit`、`secret-scan`、`dependency-audit`、`supply-chain-review`、`prompt-injection-review`、`threat-model`、`vuln-intel` 与 `incident-response`。
- **零依赖安装前扫描器（`plugin_vet`）**：支持 GitHub `owner/repo` 与本地目录，执行许可证、SBOM、40 位 commit SHA 锁定、恶意生命周期脚本/回传域名/混淆载荷、确定性数据责任审查并输出五维评分。
- **自动初筛 + 技能深审闭环**：每条发现直接指向对应技能章节，检测基准（38 样本）Macro F1 `0.903`、误报率 `0.000`。

## 装完后第一句试试

> 请用 `plugin_vet` 检查 `PerryLink/dsh-mask` 的供应链风险，并结合对应安全技能给出复核建议。

## 常用配置键

| 键 | 默认值 | 说明 |
| --- | --- | --- |
| `language` | `'zh'` | 技能语言版本：`zh` 或 `en` |
| `skillsDir` | *(未设置)* | 自定义团队安全技能目录 |
| `vet.enable` | `true` | 是否注册 `plugin_vet` 工具 |
| `vet.dataResponsibility` | `true` | 是否启用确定性数据责任审查 |
| `vet.externalScanners` | `true` | 本机存在 `osv-scanner` / `npm audit` 时优先采纳 |
| `vet.gate.policy` | `'warn'` | 门禁策略：`warn` 或 `deny` |
| `vet.timeoutMs` | `15000` | 单次拉取与扫描超时预算（毫秒） |

## 权限与边界

- 声明权限为 `files:read` 与 `network:fetch`（仅扫描 GitHub 仓库时拉取 tarball/元数据），绝不修改目标仓库或上传私有数据。
- 内置文件数（800）、单文件（256 KiB）与解压总字节（64 MiB）预算护栏；静态检查不执行目标代码。
