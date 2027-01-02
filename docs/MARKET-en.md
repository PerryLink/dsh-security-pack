# Plugin Security Inspection Pack (`dsh-security-pack`)

**One-liner**: Vet a plugin's supply chain before it enters your DeepSeek Harness profile — combines 8 bilingual security-audit `SKILL.md` skills with the zero-dependency `plugin_vet` pre-install scanner and five-dimension risk card (`PASS` / `WARN` / `FAIL`).

![dsh-security-pack real terminal run](assets/dsh-security-pack-demo.gif)

## Core Capabilities

- **Eight Bilingual Audit Skills**: `security-audit`, `secret-scan`, `dependency-audit`, `supply-chain-review`, `prompt-injection-review`, `threat-model`, `vuln-intel`, and `incident-response`.
- **Zero-Dependency Pre-Install Scanner (`plugin_vet`)**: Inspects GitHub `owner/repo` tarballs or local paths for license, lockfile SBOM, 40-char commit SHA pinning, malicious install scripts/exfil domains/obfuscation, and deterministic data-responsibility checks.
- **Automated Triage + Skill Deep-Dive**: Every finding cites the matching skill section; benchmarked at `0.903` Macro F1 and `0.000` FPR across 38 samples.

## First-Run Prompt

> Run `plugin_vet` on `PerryLink/dsh-mask` and summarize any follow-up checks using the cited security skills.

## Common Configuration Keys

| Key | Default | Meaning |
| --- | --- | --- |
| `language` | `'zh'` | Skill edition mounted to `ctx.skills`: `zh` or `en` |
| `skillsDir` | *(unset)* | Custom skill directory overriding bundled skills |
| `vet.enable` | `true` | Register the `plugin_vet` tool into `ctx.tools` |
| `vet.dataResponsibility` | `true` | Run deterministic data-responsibility checks |
| `vet.externalScanners` | `true` | Prefer local `osv-scanner` or `npm audit` findings when available |
| `vet.gate.policy` | `'warn'` | Gate verdict policy: `warn` or `deny` |
| `vet.timeoutMs` | `15000` | Fetch and scan timeout budget in milliseconds |

## Permissions & Boundaries

- Declares `files:read` and `network:fetch` (only for fetching GitHub tarballs/metadata); never modifies target repositories or uploads private data.
- Enforces file-count (800), single-file (256 KiB), and total-extract (64 MiB) guardrails; static checks never execute target package code.
