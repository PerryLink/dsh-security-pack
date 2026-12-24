# dsh-security-pack

**Audite a cadeia de suprimentos de um plugin antes que ele entre no seu perfil.**

[简体中文](README.md) · [English](README.en.md) · [Español](README.es.md) · **Português** · [हिन्दी](README.hi.md) · [Início rápido](#início-rápido) · [Configuração](#configuração) · [Perguntas frequentes](#perguntas-frequentes)

[![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-security-pack/verify.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-security-pack/actions/workflows/verify.yml) [![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-security-pack?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-security-pack?ref=badge) [![OpenSSF Scorecard](https://api.securityscorecards.dev/projects/github.com/PerryLink/dsh-security-pack/badge)](https://securityscorecards.dev/viewer/?uri=github.com/PerryLink/dsh-security-pack)

<!-- automd:compat -->
DSH `>=0.4.0-alpha.1 <0.5.0-0` (última verificação `0.4.0-alpha.1`) · Node `^22.19.0 || >=24.0.0` · Apache-2.0 · Plugin comunitário, sem afiliação com a DeepSeek (o pacote legado `@perrylink/dsh-skill-pack-security-provider` está descontinuado)
<!-- /automd:compat -->

![Execução real no terminal do dsh-security-pack](docs/assets/dsh-security-pack-demo.gif)

*Gravação real de terminal deste repositório: `plugin_vet` executa verificações de licença, SBOM, fixação de commits, padrões maliciosos e responsabilidade de dados, exibindo linha por linha o cartão de risco em cinco dimensões.*

## Visão geral

`dsh-security-pack` combina um pacote bilíngue de habilidades de auditoria de segurança com uma barreira de cadeia de suprimentos pré-instalação sem dependências para o DeepSeek Harness. Oito habilidades `SKILL.md` ensinam triagem, relatórios redigidos e ordem de remediação, enquanto o pacote `provider/` registra `plugin_vet` para executar verificações estáticas determinísticas e produzir um veredito de risco em cinco dimensões (`PASS` / `WARN` / `FAIL`).

Cada achado automatizado cita a seção correspondente da habilidade para que os agentes avancem da triagem estática para o acompanhamento manual estruturado.

## Início rápido

### 1. Instalar

```sh
dsh plugin --profile <name> add dsh-security-pack
```

### 2. Configurar a política de bloqueio (opcional)

A configuração padrão monta a edição de habilidades `zh` com `vet.gate.policy: warn`. Mude para habilidades em inglês e vereditos rígidos `deny` no patch do seu perfil ao integrar em CI ou em um gate de instalação:

```yaml
- id: skill-pack-security
  name: dsh-security-pack
  config:
    language: en
    vet:
      gate:
        policy: deny
```

### 3. Execute sua primeira triagem de cadeia de suprimentos

Reinicie o perfil e peça ao agente para inspecionar um `owner/repo` do GitHub ou um caminho local de plugin:

> Execute `plugin_vet` em `PerryLink/dsh-mask` e resuma as verificações de acompanhamento usando as habilidades de segurança citadas.

## Capacidades principais

- **Oito habilidades de auditoria bilíngues**: cobre `security-audit`, `secret-scan`, `dependency-audit`, `supply-chain-review`, `prompt-injection-review`, `threat-model`, `vuln-intel` e `incident-response`, cada uma com menos de 300 linhas e referências aprofundadas em `references/`.
- **Scanner pré-instalação sem dependências (`plugin_vet`)**: baixa um tarball do GitHub uma única vez ou analisa um diretório local sob limites rígidos de tempo, `AbortSignal`, quantidade de arquivos e bytes extraídos, pontuando cinco dimensões de 0 a 100 (licença, proveniência, dependências, scripts de build e manutenção).
- **SBOM e scanners externos de vulnerabilidades**: extrai árvores de dependências versionadas de lockfiles pnpm, npm ou yarn; adota automaticamente a saída de `osv-scanner` ou `npm audit` quando instalados localmente e rotula a origem (`builtin` / `osv-scanner` / `npm-audit`).
- **Fixação de SHA de commit e detecção de padrões maliciosos**: sinaliza referências mutáveis `@tag`/branch em vez de SHAs imutáveis de 40 caracteres em manifestos e workflows, e detecta scripts `preinstall`/`install`/`postinstall`, domínios de exfiltração e payloads ofuscados.
- **Auditoria determinística de responsabilidade de dados**: verifica listeners sem controle em pontos sensíveis (`agent/pre-step`, `tools/pre-execute`, `session/event`), endpoints externos não divulgados, aderência descrição-comportamento e payloads embutidos de injeção de prompt, citando `prompt-injection-review`.
- **Benchmark de detecção verificado**: avaliado em `benchmark/RESULTS.md` em 38 amostras (20 maliciosas / 18 benignas): Macro F1 `0.903`, Micro F1 `0.919`, FPR `0.000` (`install-scripts` 1.000, `network-exfil` 0.800, `obfuscation` 0.909).

## Como funciona

![Fluxo de trabalho do dsh-security-pack](docs/assets/dsh-security-pack-flow-v5-light.svg)

Na inicialização do Cordis, `provider/` monta a edição de idioma selecionada em `ctx.skills` por meio de `@deepseek-ai/dsh-skill-filesystem` e registra `plugin_vet` em `ctx.tools` quando `vet.enable` é verdadeiro. Ao invocar `plugin_vet`, ele baixa ou lê o alvo dentro dos limites de segurança configurados, executa todas as verificações estáticas, pontua cinco dimensões de risco e emite um veredito `PASS`, `WARN` ou `FAIL`.

Complementa o validador oficial `dsh-plugin-check` (36 verificações de contrato/qualidade): `dsh-plugin-check` verifica se um plugin está bem formado, enquanto `plugin_vet` verifica se sua origem e cadeia de suprimentos são confiáveis.

## Comandos, ferramentas e interface

| Superfície | Tipo | Finalidade |
|---|---|---|
| `plugin_vet` | Ferramenta | Scanner de cadeia de suprimentos pré-instalação (licença / SBOM / fixação de commits / padrões maliciosos / responsabilidade de dados / cartão de risco em cinco dimensões) com citações às habilidades |
| `skill-pack-security` | Provedor de habilidades | Monta `skills/` (`zh`), `skills-en/` (`en`) ou um `skillsDir` personalizado em `ctx.skills` |
| Oito habilidades `SKILL.md` | Habilidades | `security-audit`, `secret-scan`, `dependency-audit`, `supply-chain-review`, `prompt-injection-review`, `threat-model`, `vuln-intel`, `incident-response` |
| Gate pré-instalação | Política de gate | `vet.gate.policy: warn \| deny` retorna um veredito estruturado aplicado pelo chamador ou CI |

## Configuração

As sete chaves mais comuns estão listadas abaixo; consulte [docs/configuration.md](docs/configuration.md) para todas as 14 chaves e um trecho YAML completo.

| Chave | Padrão | Significado |
|---|---|---|
| `language` | `'zh'` | Edição de habilidades montada em `ctx.skills`: `zh` (`skills/`) ou `en` (`skills-en/`) |
| `skillsDir` | *(não definido)* | Diretório personalizado que substitui os diretórios bilíngues embutidos |
| `vet.enable` | `true` | Registra a ferramenta `plugin_vet` em `ctx.tools` |
| `vet.dataResponsibility` | `true` | Executa verificações determinísticas de responsabilidade de dados (pontos sensíveis, divulgação de endpoints, injeções embutidas) |
| `vet.externalScanners` | `true` | Prefere achados locais de `osv-scanner` ou `npm audit` quando disponíveis |
| `vet.gate.policy` | `'warn'` | Política de veredito do gate: `warn` (emite alerta em FAIL) ou `deny` (retorna veredito de bloqueio) |
| `vet.timeoutMs` | `15000` | Limite de tempo por invocação para download e varredura em milissegundos |

## Limites de segurança, permissões e limitações

- **Permissões declaradas**: `files:read` (para diretórios de habilidades, caminhos locais de pacotes e lockfiles) e `network:fetch` (apenas ao baixar tarballs e metadados `owner/repo` do GitHub). Nunca modifica repositórios-alvo nem envia dados do usuário.
- **Bloqueio consultivo vs. imposto**: definir `vet.gate.policy: deny` retorna um veredito estruturado de recusa, mas `plugin_vet` não intercepta nem bloqueia diretamente o comando `dsh plugin add` do host; o instalador ou o CI precisa aplicar o veredito.
- **Escopo de análise estática**: `plugin_vet` realiza verificações estáticas determinísticas sem executar código do pacote-alvo; complementa, mas não substitui a revisão humana de segurança.
- **Guardrails de recursos**: limitado por `vet.maxFiles` (800), `vet.maxFileBytes` (256 KiB) e `vet.maxExtractBytes` (64 MiB) para proteção contra bombas de arquivos compactados e repositórios gigantes.

## Compatibilidade

| Dimensão | Requisito |
|---|---|
| DeepSeek Harness (pacote `provider/`) | `>=0.4.0-alpha.1 <0.5.0-0` (verificado de `0.1.2-rc.1` até `0.4.0-alpha.1`) |
| Node.js | `^22.19.0 \|\| >=24.0.0` |
| Dependências peer | `@deepseek-ai/dsh-skill-filesystem`, `@deepseek-ai/dsh-tools` |
| Ciclo de vida | Instalação transacional de profile-bundle, ativa ao reiniciar o perfil, suporta `dispose` |

## Extensões e uso avançado

- **Habilidades internas personalizadas de auditoria**: aponte `skillsDir` para o diretório `SKILL.md` da sua equipe para combinar playbooks internos de segurança com o scanner integrado `plugin_vet`.
- **Gate de cadeia de suprimentos em CI**: invoque `plugin_vet` com `vet.gate.policy: deny` em verificações de PR junto com `osv-scanner` ou `npm audit` para bloquear plugins arriscados antes do merge.
- **Frontmatter portável entre ecossistemas**: o frontmatter de `SKILL.md` (`name`, `description`, `whenToUse`) utiliza o subconjunto portável compartilhado com habilidades do Claude Code; todo o conteúdo é original.
- **Prioridade de raízes de skills**: em conflitos de nomes, vence o rank menor: `project-dsh 100 < project-agents 200 < custom 300 < user-dsh 400 < user-agents 500`; custom 300 é a camada registrada pelo plugin (como o `provider/` opcional), não uma raiz de disco.

## Perguntas frequentes

### Por que entregar habilidades e uma ferramenta em vez de apenas um scanner?

Um scanner executa verificações mecânicas repetíveis, enquanto as habilidades orientam interpretação, triagem de falsos positivos, relatórios redigidos e ordem de remediação. O `plugin_vet` automatiza o subconjunto estático e vincula cada achado à seção correspondente da habilidade.

### `vet.gate.policy: deny` bloqueia automaticamente `dsh plugin add`?

Não. A ferramenta retorna um veredito estruturado de recusa sem interceptar a CLI do host; seu instalador, fluxo de aprovação ou etapa de CI aplica a decisão.

### Funciona sem `osv-scanner` ou `npm audit` instalados?

Sim. `plugin_vet` tem zero dependências de runtime e recorre ao SBOM embutido por lockfile e às verificações estáticas, reportando `builtin` como origem de vulnerabilidades.

### Posso desativar verificações específicas ou ajustar limites por ambiente?

Sim. Defina `vet.dataResponsibility: false` para ignorar verificações de responsabilidade de dados, ou ajuste `vet.timeoutMs` e `vet.maxFindingsPerCheck`; consulte [docs/configuration.md](docs/configuration.md) para todas as 14 chaves.

## Ecossistema e interoperabilidade

- Trabalha em conjunto com `dsh-plugin-check` para que validação de contrato e triagem de cadeia de suprimentos rodem lado a lado.
- Compõe-se de forma limpa no mesmo perfil com [dsh-mask](https://github.com/PerryLink/dsh-mask) e [dsh-permission-rules](https://github.com/PerryLink/dsh-permission-rules) sem colisões de nomes de ferramentas ou serviços.
- Veja todos os 99 plugins da família em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

Repositório canônico: [PerryLink/dsh-security-pack](https://github.com/PerryLink/dsh-security-pack) ([espelho no Gitee](https://gitee.com/perrylink/dsh-security-pack)). Relate problemas em [Issues](https://github.com/PerryLink/dsh-security-pack/issues).

```sh
pnpm run check
pnpm run check:readmes
cd provider && pnpm test
```

Licença: [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
