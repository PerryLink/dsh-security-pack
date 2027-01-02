# dsh-security-pack

**在插件装进 profile 之前，先把它的供应链底细查清楚。**

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-security-pack/verify.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-security-pack/actions/workflows/verify.yml) [![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-security-pack?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-security-pack?ref=badge) [![OpenSSF Scorecard](https://api.securityscorecards.dev/projects/github.com/PerryLink/dsh-security-pack/badge)](https://securityscorecards.dev/viewer/?uri=github.com/PerryLink/dsh-security-pack)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0`（已对齐 `0.4.1-alpha.1` PTC 默认模式：`plugin_vet` 标注只读 `isConcurrencySafe`）· Node `^24.22.3 || >=26.13.1` · Apache-2.0 · 最近核验 `dsh-v0.4.1-alpha.1`（2026-12-29）· 社区插件，与 DeepSeek 官方无关（原 scoped 包 `@perrylink/dsh-skill-pack-security-provider` 已弃用）
<!-- /automd:compat -->

![dsh-security-pack 真实终端运行](docs/assets/dsh-security-pack-demo.gif)

*本仓库一次真实 `plugin_vet` 终端运行的动图回放：逐行组装许可证、SBOM、commit 锁定、恶意模式与数据责任检查并输出五维风险卡。*

## 简介

`dsh-security-pack` 是面向 DeepSeek Harness 的安全审计技能包与安装前供应链门禁。它将两类能力装进同一个可挂载 bundle：八个中英双语 `SKILL.md` 审计技能负责传授安全评审方法论（分级、脱敏报告与修复排序），`provider/` 注册的零依赖 `plugin_vet` 工具负责自动执行安装前静态扫描并输出五维加权风险卡（`PASS` / `WARN` / `FAIL`）。

每条自动化发现都会直接指回对应技能章节，形成“自动初筛 → 技能深审 → 门禁放行”的闭环。

## 快速上手

### 1. 安装

```sh
dsh plugin --profile <name> add dsh-security-pack
```

### 2. 配置门禁策略（可选）

默认启用 `zh` 技能集与 `vet.gate.policy: warn`。若需要在 `FAIL` 时返回拒绝判定供安装器或 CI 阻断，在 profile patch 中设置 `deny`：

```yaml
- id: skill-pack-security
  name: dsh-security-pack
  config:
    language: zh
    vet:
      gate:
        policy: deny
```

### 3. 运行一次供应链审查

重启目标 profile 后，直接让 agent 调用 `plugin_vet` 审查任意 GitHub `owner/repo` 或本地插件目录：

> 请用 `plugin_vet` 检查 `PerryLink/dsh-mask` 的供应链风险，并结合对应安全技能给出复核建议。

## 核心能力

- **八个双语安全审计技能**：覆盖 `security-audit`、`secret-scan`、`dependency-audit`、`supply-chain-review`、`prompt-injection-review`、`threat-model`、`vuln-intel` 与 `incident-response`，每个主文件不超过 300 行，采用渐进披露将细节放在 `references/`。
- **零依赖安装前扫描器（`plugin_vet`）**：一次性拉取 GitHub tarball 或读取本地路径（严格遵守超时与 `AbortSignal` 及解压字节预算），输出五维风险评分（许可证、来源、依赖、构建脚本、维护状态，每维 0–100 分）。
- **SBOM 与外部漏洞库协作**：从 pnpm/npm/yarn 锁文件提取带版本的依赖树；检测到本机已安装 `osv-scanner` 或 `npm audit` 时自动采纳其漏洞输出并在报告中标注来源（`builtin` / `osv-scanner` / `npm-audit`）。
- **不可变 commit 锁定与恶意模式检测**：校验安装清单 ref 与 workflow action 是否锁定 40 位 commit SHA；识别 `preinstall`/`install`/`postinstall` 生命周期脚本、网络回传域名与发布包中的混淆/编码载荷。
- **确定性数据责任审查**：检查敏感 seam（`agent/pre-step`、`tools/pre-execute`、`session/event` 等）的无门控监听、README 未披露的出站端点、描述-行为关键词覆盖率及随包文本中的提示注入载荷；发现自动指向 `prompt-injection-review`。
- **可验证检出基准**：在 `benchmark/RESULTS.md`（38 个样本：20 恶意 / 18 良性）上实现 Macro F1 `0.903`、Micro F1 `0.919`、误报率 `0.000`（`install-scripts` 1.000、`network-exfil` 0.800、`obfuscation` 0.909）。

## 工作原理

![dsh-security-pack 工作流](docs/assets/dsh-security-pack-flow-v5-light.svg)

`provider/` 在 Cordis 启动时执行两件事：通过 `@deepseek-ai/dsh-skill-filesystem` 契约将对应语言的八个技能注册到 `ctx.skills`，并按 `vet.enable` 向 `ctx.tools` 注册 `plugin_vet`。当用户或 CI 触发 `plugin_vet` 时，工具在文件数与解压字节预算内跑完静态检查，汇总五维评分并依据 `vet.gate.policy` 输出 `PASS` / `WARN` / `FAIL` 判定。

与官方插件校验器 `dsh-plugin-check`（36 项契约/质量检测）职责互补：`dsh-plugin-check` 回答“插件是否符合结构与契约”，`plugin_vet` 回答“该包来源与供应链是否可信”。

## 命令、工具与界面

| 表面 | 类型 | 说明 |
|---|---|---|
| `plugin_vet` | Tool | 安装前供应链扫描（许可证 / SBOM / commit 锁定 / 恶意模式 / 数据责任 / 五维风险卡）；发现直接引用技能章节 |
| `skill-pack-security` | Skill Provider | 按 `language`（`zh` / `en`）或 `skillsDir` 将八个安全技能挂载到 `ctx.skills` |
| 八个 `SKILL.md` 技能 | Skills | `security-audit`、`secret-scan`、`dependency-audit`、`supply-chain-review`、`prompt-injection-review`、`threat-model`、`vuln-intel`、`incident-response` |
| 安装门禁 | Gate Policy | `vet.gate.policy: warn \| deny` 返回结构化门禁判定，由安装器或 CI 决定放行 |

## 配置

以下列出最高频的 7 个配置键；完整 14 个键与 YAML 示例见 [docs/configuration.md](docs/configuration.md)。

| 键 | 默认值 | 含义 |
|---|---|---|
| `language` | `'zh'` | 挂载的技能语言版本：`zh`（`skills/`）或 `en`（`skills-en/`） |
| `skillsDir` | *(未设置)* | 自定义技能目录路径，覆盖内置双语技能目录 |
| `vet.enable` | `true` | 是否注册 `plugin_vet` 工具 |
| `vet.dataResponsibility` | `true` | 是否启用确定性数据责任审查（敏感 seam、端点披露、注入载荷） |
| `vet.externalScanners` | `true` | 本机存在 `osv-scanner` 或 `npm audit` 时优先采纳其漏洞结果 |
| `vet.gate.policy` | `'warn'` | 门禁策略：`warn`（告警放行）或 `deny`（返回拒绝判定） |
| `vet.timeoutMs` | `15000` | 单次拉取与扫描超时预算（毫秒） |

## 安全边界、权限与已知限制

- **声明权限**：`files:read`（读取技能目录、本地待审包或锁文件）与 `network:fetch`（仅在扫描 GitHub `owner/repo` 时下载 tarball 与元数据）。不写入目标代码库，不上传用户私有数据。
- **不拦截宿主安装命令**：`plugin_vet` 在 `vet.gate.policy: deny` 下返回拒绝判定，但工具本身不劫持宿主的 `dsh plugin add`，需由上层安装器、PR 流程或 CI 消费该判定。
- **静态检查边界**：`plugin_vet` 覆盖确定性静态子集（不执行目标包代码），不能替代人工安全审计；动态投毒或复杂业务逻辑仍需结合随包技能人工深审。
- **资源护栏**：内置文件数（800）、单文件字节（256 KiB）与解压总字节（64 MiB）上限，防止压缩炸弹与超大仓库拖慢宿主。

## 兼容性

| 维度 | 要求 |
|---|---|
| DeepSeek Harness（发布包 `provider/`） | `>=0.4.0-rc.1 <0.5.0-0`（已对齐 `0.4.0-rc.1` 与 `0.4.1-alpha.1`） |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| 依赖插件 | `@deepseek-ai/dsh-skill-filesystem`、`@deepseek-ai/dsh-tools` |
| 生命周期 | 事务式 profile-bundle 安装，重启 profile 生效，支持 `dispose` 清理 |

## 扩展与进阶

- **自定义组织内部审计技能**：将 `skillsDir` 指向团队自维护的 `SKILL.md` 目录，即可复用同一 `skill-pack-security` provider 与 `plugin_vet` 门禁。
- **CI 供应链门禁**：在仓库 PR 或发布流水线中调用 `plugin_vet` 并设置 `vet.gate.policy: deny`，可与 `osv-scanner` / `npm audit` 协同作为合并前硬门禁。
- **技能格式兼容**：`SKILL.md` frontmatter（`name` / `description` / `whenToUse`）兼容 Claude Code 技能公共子集，全部内容原创。
- **技能根目录优先级**：同层重名时低 rank 胜：`project-dsh 100 < project-agents 200 < custom 300 < user-dsh 400 < user-agents 500`；custom 300 是插件注册层（如可选 `provider/`），不是磁盘根目录。

## FAQ

### 为什么同时提供技能包和工具，而不是只做扫描器？

工具擅长稳定执行机械化检查并返回结构化发现，但不擅长结合业务上下文做误报分级、脱敏汇报和修复排序。技能负责传授方法论，`plugin_vet` 负责自动化初筛并把每条发现指向对应技能章节，两者互补。

### 开启 `vet.gate.policy: deny` 后会自动阻断 `dsh plugin add` 吗？

不会自动劫持宿主命令。`deny` 会让 `plugin_vet` 返回明确的拒绝判定与原因，便于安装器、agent 审批流程或 CI 脚本据此中止安装。

### 本机没有安装 `osv-scanner` 或 `npm audit` 时还能工作吗？

可以。`plugin_vet` 零外部依赖，会自动回退至内置锁文件 SBOM 与静态规则扫描，并在报告中如实标注依赖检查来源为 `builtin`。

### 发现的误报或特定部署场景可以调整吗？

可以。可通过 `vet.dataResponsibility: false` 按部署关闭数据责任审查，或通过 `vet.maxFindingsPerCheck`、`vet.timeoutMs` 调整预算；完整键列表见 [docs/configuration.md](docs/configuration.md)。

## 生态与互操作

- 与 `dsh-plugin-check` 互补：分别覆盖“插件契约质量”与“来源供应链安全”。
- 与 [dsh-mask](https://github.com/PerryLink/dsh-mask)、[dsh-permission-rules](https://github.com/PerryLink/dsh-permission-rules) 等安全/边界插件无工具名、服务键或事件冲突，可同一 profile 组合使用。
- 完整 99 个插件列表见 [docs/family.md](docs/family.md)。

## 开发与许可证

唯一主仓库：[PerryLink/dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)（[Gitee 镜像](https://gitee.com/perrylink/dsh-security-pack)），问题反馈请提交至 [Issues](https://github.com/PerryLink/dsh-security-pack/issues)。

```sh
pnpm run check
pnpm run check:readmes
cd provider && pnpm test
```

许可证：[Apache-2.0](LICENSE)。

<!-- automd:footer -->
<!-- /automd:footer -->
