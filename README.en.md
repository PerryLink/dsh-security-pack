# dsh-security-pack

**Vet a plugin's supply chain before it ever enters your profile.**

[简体中文](README.md) · [English](README.en.md) · [Quick Start](#quick-start) · [Configuration](#configuration) · [FAQ](#faq)

[![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-security-pack/verify.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-security-pack/actions/workflows/verify.yml) [![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-security-pack?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-security-pack?ref=badge) [![OpenSSF Scorecard](https://api.securityscorecards.dev/projects/github.com/PerryLink/dsh-security-pack/badge)](https://securityscorecards.dev/viewer/?uri=github.com/PerryLink/dsh-security-pack)

<!-- automd:compat -->
DSH `>=0.4.0-alpha.1 <0.5.0-0` (latest verified `0.4.0-alpha.1`) · Node `^22.19.0 || >=24.0.0` · Apache-2.0 · Community plugin, unaffiliated with DeepSeek (legacy scoped package `@perrylink/dsh-skill-pack-security-provider` is deprecated)
<!-- /automd:compat -->

![dsh-security-pack real terminal run](docs/assets/dsh-security-pack-demo.gif)

*Real terminal replay from this repository: `plugin_vet` runs license, SBOM, commit-pinning, malicious-pattern, and data-responsibility checks and renders the five-dimension risk card line by line.*

## Overview

`dsh-security-pack` combines a bilingual security-audit skill pack with a zero-dependency pre-install supply-chain gate for DeepSeek Harness. Eight `SKILL.md` audit skills teach triage, redacted reporting, and remediation ordering, while the `provider/` package registers `plugin_vet` to run deterministic static checks and produce a five-dimension risk verdict (`PASS` / `WARN` / `FAIL`).

Every automated finding cites the matching skill section so agents move cleanly from static screening to structured manual follow-up.

## Quick Start

### 1. Install

```sh
dsh plugin --profile <name> add dsh-security-pack
```

### 2. Configure the Gate Policy (Optional)

The default setup mounts the `zh` skill edition with `vet.gate.policy: warn`. Switch to English skills and strict `deny` verdicts in your profile patch when wiring into CI or an installer gate:

```yaml
- id: skill-pack-security
  name: dsh-security-pack
  config:
    language: en
    vet:
      gate:
        policy: deny
```

### 3. Run Your First Supply-Chain Vet

Restart the profile and ask the agent to inspect a GitHub `owner/repo` or local plugin path:

> Run `plugin_vet` on `PerryLink/dsh-mask` and summarize any follow-up checks using the cited security skills.

## Core Capabilities

- **Eight Bilingual Audit Skills**: Covers `security-audit`, `secret-scan`, `dependency-audit`, `supply-chain-review`, `prompt-injection-review`, `threat-model`, `vuln-intel`, and `incident-response`, each kept under 300 lines with deep references in `references/`.
- **Zero-Dependency Pre-Install Scanner (`plugin_vet`)**: Fetches a GitHub tarball once or scans a local directory within strict timeout, `AbortSignal`, file-count, and extraction-byte budgets, scoring five dimensions from 0 to 100 (license, provenance, dependencies, build scripts, maintenance).
- **SBOM & External Vulnerability Scanners**: Extracts versioned dependency trees from pnpm, npm, or yarn lockfiles; automatically adopts `osv-scanner` or `npm audit` output when installed locally and labels the source (`builtin` / `osv-scanner` / `npm-audit`).
- **Commit SHA Pinning & Malicious Pattern Detection**: Flags mutable `@tag`/branch refs instead of immutable 40-char commit SHAs in install manifests and workflow actions, and catches `preinstall`/`install`/`postinstall` scripts, exfiltration domains, and obfuscated payloads.
- **Deterministic Data-Responsibility Audit**: Checks ungated listeners on sensitive seams (`agent/pre-step`, `tools/pre-execute`, `session/event`), undisclosed outbound endpoints, description-to-behavior coverage, and embedded prompt-injection payloads, citing `prompt-injection-review`.
- **Verified Detection Benchmark**: Evaluated in `benchmark/RESULTS.md` across 38 samples (20 malicious / 18 benign): Macro F1 `0.903`, Micro F1 `0.919`, FPR `0.000` (`install-scripts` 1.000, `network-exfil` 0.800, `obfuscation` 0.909).

## How It Works

![dsh-security-pack workflow](docs/assets/dsh-security-pack-flow-v5-light.svg)

At Cordis startup, `provider/` mounts the selected language edition into `ctx.skills` through `@deepseek-ai/dsh-skill-filesystem` and registers `plugin_vet` into `ctx.tools` when `vet.enable` is true. Invoking `plugin_vet` downloads or reads the target within configured safety budgets, runs all static checks, scores five risk dimensions, and emits a `PASS`, `WARN`, or `FAIL` gate verdict.

It complements the official `dsh-plugin-check` validator (36 contract/quality checks): `dsh-plugin-check` verifies whether a plugin is well-formed, while `plugin_vet` verifies whether its origin and supply chain are trustworthy.

## Commands, Tools, and UI

| Surface | Kind | Purpose |
|---|---|---|
| `plugin_vet` | Tool | Pre-install supply-chain scanner (license / SBOM / commit pinning / malicious patterns / data responsibility / five-dimension risk card) with skill citations |
| `skill-pack-security` | Skill Provider | Mounts `skills/` (`zh`), `skills-en/` (`en`), or a custom `skillsDir` into `ctx.skills` |
| Eight `SKILL.md` skills | Skills | `security-audit`, `secret-scan`, `dependency-audit`, `supply-chain-review`, `prompt-injection-review`, `threat-model`, `vuln-intel`, `incident-response` |
| Pre-install gate | Gate Policy | `vet.gate.policy: warn \| deny` returns a structured verdict enforced by the caller or CI |

## Configuration

The seven most common keys are shown below; see [docs/configuration.md](docs/configuration.md) for all 14 keys and a full YAML snippet.

| Key | Default | Meaning |
|---|---|---|
| `language` | `'zh'` | Skill edition mounted to `ctx.skills`: `zh` (`skills/`) or `en` (`skills-en/`) |
| `skillsDir` | *(unset)* | Custom directory overriding the bundled bilingual skill directories |
| `vet.enable` | `true` | Register the `plugin_vet` tool into `ctx.tools` |
| `vet.dataResponsibility` | `true` | Run deterministic data-responsibility checks (sensitive seams, endpoint disclosure, embedded injections) |
| `vet.externalScanners` | `true` | Prefer local `osv-scanner` or `npm audit` vulnerability findings when available |
| `vet.gate.policy` | `'warn'` | Gate verdict policy: `warn` (emit warning on FAIL) or `deny` (return deny verdict) |
| `vet.timeoutMs` | `15000` | Per-invocation fetch and scan timeout budget in milliseconds |

## Security Boundaries, Permissions, and Limitations

- **Declared Permissions**: `files:read` (for skill directories, local package paths, and lockfiles) and `network:fetch` (only when fetching GitHub `owner/repo` tarballs and metadata). It never modifies target repositories or uploads user data.
- **Advisory vs. Enforced Blocking**: Setting `vet.gate.policy: deny` returns a structured deny verdict, but `plugin_vet` does not hook or block the host `dsh plugin add` command directly; the installer or CI must enforce the verdict.
- **Static Analysis Scope**: `plugin_vet` performs deterministic static checks without executing target package code; it complements rather than replaces human security review.
- **Resource Guardrails**: Bounded by `vet.maxFiles` (800), `vet.maxFileBytes` (256 KiB), and `vet.maxExtractBytes` (64 MiB) to defend against archive bombs and oversized repositories.

## Compatibility

| Dimension | Requirement |
|---|---|
| DeepSeek Harness (`provider/` package) | `>=0.4.0-alpha.1 <0.5.0-0` (verified `0.1.2-rc.1` through `0.4.0-alpha.1`) |
| Node.js | `^22.19.0 \|\| >=24.0.0` |
| Peer Dependencies | `@deepseek-ai/dsh-skill-filesystem`, `@deepseek-ai/dsh-tools` |
| Lifecycle | Transactional profile-bundle install, activates on profile restart, supports `dispose` |

## Extensions and Advanced Usage

- **Custom Internal Audit Skills**: Point `skillsDir` to your team's `SKILL.md` directory to combine internal security playbooks with the built-in `plugin_vet` scanner.
- **CI Supply-Chain Gate**: Invoke `plugin_vet` with `vet.gate.policy: deny` in PR checks alongside `osv-scanner` or `npm audit` to block risky plugin additions before merge.
- **Cross-Ecosystem Skill Frontmatter**: `SKILL.md` frontmatter (`name`, `description`, `whenToUse`) uses the portable subset shared with Claude Code skills; all content is original.
- **Skill-Root Priority**: lower rank wins same-name conflicts: `project-dsh 100 < project-agents 200 < custom 300 < user-dsh 400 < user-agents 500`; custom 300 is the plugin-registered layer (such as the optional `provider/`), not a disk root.

## FAQ

### Why ship both skills and a tool instead of only a scanner?

A scanner runs repeatable mechanical checks, while skills guide interpretation, false-positive triage, redacted reporting, and remediation order. `plugin_vet` automates the static subset and links every finding back to the corresponding skill section.

### Does `vet.gate.policy: deny` automatically block `dsh plugin add`?

No. The tool returns a structured deny verdict without intercepting the host CLI; your installer, approval workflow, or CI step enforces the decision.

### Does it work without `osv-scanner` or `npm audit` installed?

Yes. `plugin_vet` has zero runtime dependencies and falls back to its built-in lockfile SBOM and static checks, reporting `builtin` as the vulnerability source.

### Can I disable specific checks or tune budgets per deployment?

Yes. Set `vet.dataResponsibility: false` to skip data-responsibility checks, or tune `vet.timeoutMs` and `vet.maxFindingsPerCheck`; see [docs/configuration.md](docs/configuration.md) for all 14 keys.

## Ecosystem and Interoperability

- Pairs with `dsh-plugin-check` so contract validation and supply-chain vetting run side by side.
- Composes cleanly in the same profile with [dsh-mask](https://github.com/PerryLink/dsh-mask) and [dsh-permission-rules](https://github.com/PerryLink/dsh-permission-rules) with no tool-name or service collisions.
- See all 99 plugins in the family at [docs/family.md](docs/family.md).

## Development and License

Canonical repository: [PerryLink/dsh-security-pack](https://github.com/PerryLink/dsh-security-pack) ([Gitee mirror](https://gitee.com/perrylink/dsh-security-pack)). Report issues at [Issues](https://github.com/PerryLink/dsh-security-pack/issues).

```sh
pnpm run check
pnpm run check:readmes
cd provider && pnpm test
```

License: [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
