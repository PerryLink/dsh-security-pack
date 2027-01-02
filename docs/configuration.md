# dsh-security-pack 完整配置参考

本页列出 `dsh-security-pack`（`provider/` 插件）支持的全部 14 个配置键，主 `README.md` 仅展示最高频的 7 个键。

## 全部配置键（14 个）

| 键 | 默认值 | 含义 |
|---|---|---|
| `language` | `'zh'` | 挂载到 `ctx.skills` 的技能语言版本：`zh`（`skills/`）或 `en`（`skills-en/`） |
| `watch` | `false` | 是否监听技能目录文件变更并热刷新 |
| `skillsDir` | *(未设置)* | 自定义技能目录路径，覆盖内置 `skills/` 或 `skills-en/` |
| `vet.enable` | `true` | 是否向 `ctx.tools` 注册 `plugin_vet` 安装前供应链扫描工具 |
| `vet.timeoutMs` | `15000` | 单次 `plugin_vet` 网络下载与扫描超时预算（毫秒），遵守 `AbortSignal` |
| `vet.maxFiles` | `800` | 单次扫描最多读取的文件数上限 |
| `vet.maxFileBytes` | `262144` | 单个文件最大读取字节数（256 KiB） |
| `vet.maxExtractBytes` | `67108864` | tarball 解压总字节数上限（64 MiB），防止压缩炸弹 |
| `vet.maxDepNodes` | `600` | 从锁文件提取 SBOM 依赖树的节点数上限 |
| `vet.maxFindingsPerCheck` | `12` | 每项检查最多保留的发现条数 |
| `vet.dataResponsibility` | `true` | 是否启用确定性数据责任审查（敏感 seam 监听、出站端点披露、描述-行为覆盖率、嵌入式注入载荷） |
| `vet.externalScanners` | `true` | 检测到本机 `osv-scanner` 或 `npm audit` 时是否优先采用其漏洞输出，并在报告中标注来源 |
| `vet.userAgent` | `dsh-security-pack/3.0.10 (+https://github.com/PerryLink/dsh-security-pack)` | 拉取 GitHub tarball 与仓库元数据时使用的 HTTP User-Agent |
| `vet.gate.policy` | `'warn'` | 安装前门禁策略：`warn`（FAIL 时输出警告但不阻断）或 `deny`（返回拒绝判定，由安装器或 CI 执行拦截） |

## Profile 配置示例

```yaml
- id: skill-pack-security
  name: dsh-security-pack
  config:
    language: zh
    watch: false
    vet:
      enable: true
      timeoutMs: 15000
      maxFiles: 800
      maxFileBytes: 262144
      maxExtractBytes: 67108864
      maxDepNodes: 600
      maxFindingsPerCheck: 12
      dataResponsibility: true
      externalScanners: true
      gate:
        policy: deny
```
