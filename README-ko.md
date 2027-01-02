# dsh-security-pack

**프로필에 플러그인을 설치하기 전에 공급망 위험을 먼저 검증합니다.**

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · 커뮤니티 플러그인(DeepSeek 공식과 무관)
<!-- /automd:compat -->

![dsh-security-pack 실제 터미널 실행](docs/assets/dsh-security-pack-demo.gif)

*`plugin_vet`가 라이선스, SBOM, commit 고정, 악성 패턴, 데이터 책임 검사를 수행하고 5축 위험 카드를 출력하는 실제 리플레이입니다.*

## 개요

`dsh-security-pack`은 DeepSeek Harness용 보안 감사 스킬 팩과 설치 전 공급망 게이트를 결합합니다. 8개의 이중 언어 `SKILL.md` 감사 스킬이 분류와 조치 순서를 안내하고, `provider/`의 제로 의존성 `plugin_vet` 도구가 정적 스캔 후 5축 위험 판정(`PASS` / `WARN` / `FAIL`)을 출력합니다.

모든 자동 발견 항목은 해당 스킬 섹션을 직접 인용해 자동 초동 점검에서 수동 심층 검토로 자연스럽게 이어집니다.

## 빠른 시작

### 1. 설치

```sh
dsh plugin --profile <name> add dsh-security-pack
```

### 2. 게이트 정책 설정(선택)

기본값은 `zh` 스킬과 `vet.gate.policy: warn`입니다. CI나 설치 게이트에서 `FAIL` 시 거부 판정을 반환하려면 `deny`를 설정합니다:

```yaml
- id: skill-pack-security
  name: dsh-security-pack
  config:
    language: en
    vet:
      gate:
        policy: deny
```

### 3. 첫 공급망 점검 실행

프로필 재시작 후 `plugin_vet`으로 GitHub `owner/repo` 또는 로컬 디렉터리를 검사합니다:

> `plugin_vet`으로 `PerryLink/dsh-mask`의 공급망 위험을 점검하고 인용된 보안 스킬에 따라 후속 검토 항목을 요약해 주세요.

## 핵심 기능

- **8개 이중 언어 감사 스킬**: `security-audit`, `secret-scan`, `dependency-audit`, `supply-chain-review`, `prompt-injection-review`, `threat-model`, `vuln-intel`, `incident-response`.
- **제로 의존성 설치 전 스캐너(`plugin_vet`)**: 엄격한 타임아웃, 파일 수, 압축 해제 바이트 예산 내에서 GitHub tarball 또는 로컬 경로를 검사하고 5축(라이선스, 출처, 의존성, 빌드 스크립트, 유지보수)을 0–100점으로 채점합니다.
- **SBOM 및 외부 취약점 스캐너 연동**: pnpm/npm/yarn 락파일에서 의존성 트리를 추출하며 로컬 `osv-scanner` 또는 `npm audit`가 있으면 자동 채택합니다.
- **불변 commit SHA 고정 및 악성 패턴 탐지**: 40자리 SHA 미고정 ref, 설치 라이프사이클 스크립트, 외부 유출 도메인, 난독화 페이로드를 탐지합니다.
- **결정론적 데이터 책임 감사**: 민감 seam 무단 리스너, 미공개 외부 엔드포인트, 프롬프트 인젝션을 탐지하고 `prompt-injection-review`를 인용합니다.
- **검증된 탐지 벤치마크**: 38개 샘플 기준 Macro F1 `0.903`, Micro F1 `0.919`, 오탐률 `0.000`.

## 동작 원리

![dsh-security-pack 워크플로](docs/assets/dsh-security-pack-flow-v5-light.svg)

Cordis 시작 시 `provider/`가 선택 언어의 8개 스킬을 `ctx.skills`에 마운트하고 `vet.enable`이 참이면 `plugin_vet`을 `ctx.tools`에 등록합니다. 호출 시 정적 검사를 수행하고 `vet.gate.policy`에 따라 `PASS` / `WARN` / `FAIL` 판정을 반환합니다.

공식 `dsh-plugin-check`(계약/품질 검증)와 상호 보완하며 출처와 공급망 신뢰성을 검증합니다.

## 명령, 도구 및 UI

| 표면 | 유형 | 설명 |
| --- | --- | --- |
| `plugin_vet` | Tool | 설치 전 공급망 스캐너(라이선스 / SBOM / commit 고정 / 악성 패턴 / 데이터 책임 / 5축 위험 카드) |
| `skill-pack-security` | Skill Provider | `language` 또는 `skillsDir`에 따라 8개 보안 스킬을 `ctx.skills`에 마운트 |
| 8개 `SKILL.md` 스킬 | Skills | `security-audit`, `secret-scan`, `dependency-audit`, `supply-chain-review`, `prompt-injection-review`, `threat-model`, `vuln-intel`, `incident-response` |
| 설치 전 게이트 | Gate Policy | `vet.gate.policy: warn \| deny`로 구조화된 게이트 판정 반환 |

## 설정

가장 자주 쓰는 7개 키는 아래와 같으며, 전체 14개 키는 [docs/configuration.md](docs/configuration.md)에 있습니다.

| 키 | 기본값 | 의미 |
| --- | --- | --- |
| `language` | `'zh'` | 마운트할 스킬 언어 버전: `zh`(`skills/`) 또는 `en`(`skills-en/`) |
| `skillsDir` | *(미설정)* | 내장 스킬을 대체할 사용자 지정 스킬 디렉터리 |
| `vet.enable` | `true` | `plugin_vet` 도구 등록 여부 |
| `vet.dataResponsibility` | `true` | 결정론적 데이터 책임 감사 활성화 여부 |
| `vet.externalScanners` | `true` | 로컬 `osv-scanner` 또는 `npm audit` 결과 우선 채택 여부 |
| `vet.gate.policy` | `'warn'` | 게이트 판정 정책: `warn` 또는 `deny` |
| `vet.timeoutMs` | `15000` | 호출당 가져오기 및 스캔 타임아웃 예산(ms) |

## 보안 경계, 권한 및 알려진 제한 사항

- **선언 권한**: `files:read`와 `network:fetch`(GitHub 저장소 스캔 시 tarball/메타데이터 조회 전용). 대상 저장소 수정이나 개인 데이터 업로드 없음.
- **호스트 명령 비가로채기**: `deny`는 거부 판정만 반환하며 `dsh plugin add`를 직접 가로채지 않습니다.
- **정적 분석 범위**: 대상 코드를 실행하지 않으므로 수동 보안 감사를 보완합니다.
- **리소스 가드레일**: 파일 수 800, 단일 파일 256 KiB, 총 압축 해제 64 MiB 상한 적용.

## 호환성

| 항목 | 요구 사항 |
| --- | --- |
| DeepSeek Harness(`provider/` 패키지) | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Peer 의존성 | `@deepseek-ai/dsh-skill-filesystem`, `@deepseek-ai/dsh-tools` |
| 라이프사이클 | 트랜잭션 profile-bundle 설치, 프로필 재시작 시 활성화, `dispose` 지원 |

## 확장 및 고급 사용

- **조직 내부 감사 스킬**: `skillsDir`로 팀 자체 `SKILL.md` 디렉터리를 연결할 수 있습니다.
- **CI 공급망 게이트**: PR 검사에서 `vet.gate.policy: deny`와 함께 실행합니다.
- **스킬 루트 우선순위**: 동일 이름 충돌 시 낮은 rank 우선: `project-dsh 100 < project-agents 200 < custom 300 < user-dsh 400 < user-agents 500`.

## FAQ

### 스캐너만 두지 않고 스킬을 함께 제공하는 이유는 무엇인가요?

스캐너는 반복 가능한 기계 점검을 수행하고, 스킬은 오탐 분류·마스킹 보고·조치 우선순위 방법론을 제공해 상호 보완합니다.

### `vet.gate.policy: deny`를 켜면 `dsh plugin add`가 자동 차단되나요?

아니요. 구조화된 거부 판정을 반환하며 설치기나 CI 스크립트가 이를 근거로 중단합니다.

### `osv-scanner`나 `npm audit`가 없어도 작동하나요?

예. 제로 의존성으로 내장 SBOM 및 정적 검사로 자동 폴백하며 출처를 `builtin`으로 표시합니다.

### 배포 환경에 맞게 검사나 예산을 조정할 수 있나요?

예. `vet.dataResponsibility: false`나 `vet.timeoutMs`, `vet.maxFindingsPerCheck`로 조정할 수 있습니다.

## 생태계 및 상호운용성

- `dsh-plugin-check`와 상호 보완해 계약 검증과 공급망 검증을 함께 수행합니다.
- `dsh-mask`, `dsh-permission-rules`와 충돌 없이 동일 프로필에서 조합 가능합니다.
- 전체 플러그인 목록은 [docs/family.md](docs/family.md)를 참고하세요.

## 개발 및 라이선스

공식 저장소: `PerryLink/dsh-security-pack`.

```sh
pnpm run check
pnpm run check:readmes
cd provider && pnpm test
```

라이선스: [Apache-2.0](LICENSE).
