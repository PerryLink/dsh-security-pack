# dsh-security-pack

**Audite a cadeia de suprimentos de um plugin antes de instalá-lo no seu perfil.**

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Plugin comunitário sem afiliação com a DeepSeek
<!-- /automd:compat -->

![Execução real do dsh-security-pack no terminal](docs/assets/dsh-security-pack-demo.gif)

*Replay real no terminal: `plugin_vet` executa verificações de licença, SBOM, fixação de commit, padrões maliciosos e responsabilidade de dados, gerando o cartão de risco em cinco dimensões.*

## Visão geral

`dsh-security-pack` combina um pacote bilíngue de habilidades de auditoria de segurança com um gate pré-instalação sem dependências para DeepSeek Harness. Oito habilidades `SKILL.md` orientam triagem e correção, enquanto `provider/` registra `plugin_vet` para verificações estáticas determinísticas e veredito (`PASS` / `WARN` / `FAIL`).

Cada achado automatizado cita a seção de habilidade correspondente para revisão manual estruturada.

## Início rápido

### 1. Instalação

```sh
dsh plugin --profile <name> add dsh-security-pack
```

### 2. Configurar política do gate (opcional)

Por padrão monta as habilidades `zh` com `vet.gate.policy: warn`. Use `en` e `deny` para integração com CI ou instaladores:

```yaml
- id: skill-pack-security
  name: dsh-security-pack
  config:
    language: en
    vet:
      gate:
        policy: deny
```

### 3. Executar a primeira auditoria

Reinicie o perfil e peça ao agente para inspecionar um `owner/repo` do GitHub ou diretório local:

> Execute `plugin_vet` em `PerryLink/dsh-mask` e resuma as verificações de acompanhamento usando as habilidades citadas.

## Recursos principais

- **Oito habilidades bilíngues de auditoria**: `security-audit`, `secret-scan`, `dependency-audit`, `supply-chain-review`, `prompt-injection-review`, `threat-model`, `vuln-intel` e `incident-response`.
- **Scanner pré-instalação sem dependências (`plugin_vet`)**: inspeciona tarballs do GitHub ou diretórios locais dentro de limites estritos de tempo, arquivos e bytes extraídos, pontuando 5 dimensões de 0 a 100.
- **SBOM e scanners externos de vulnerabilidades**: extrai árvores de dependências de lockfiles pnpm/npm/yarn e adota `osv-scanner` ou `npm audit` quando instalados localmente.
- **Fixação de commit SHA e padrões maliciosos**: detecta referências sem SHA de 40 caracteres, scripts de instalação, domínios de exfiltração e payloads ofuscados.
- **Auditoria determinística de responsabilidade de dados**: verifica seams sensíveis sem controle, endpoints de saída não declarados e injeção de prompts.
- **Benchmark verificado**: em 38 amostras atinge Macro F1 `0.903`, Micro F1 `0.919` e FPR `0.000`.

## Como funciona

![Fluxo de trabalho do dsh-security-pack](docs/assets/dsh-security-pack-flow-v5-light.svg)

Na inicialização do Cordis, `provider/` monta a edição de idioma selecionada em `ctx.skills` e registra `plugin_vet` em `ctx.tools` quando `vet.enable` está ativo. Complementa o `dsh-plugin-check` verificando procedência e cadeia de suprimentos.

## Comandos, ferramentas e interface

| Superfície | Tipo | Finalidade |
| --- | --- | --- |
| `plugin_vet` | Tool | Scanner pré-instalação (licença / SBOM / commit pinning / padrões maliciosos / responsabilidade de dados / cartão de 5 eixos) |
| `skill-pack-security` | Skill Provider | Monta `skills/` (`zh`), `skills-en/` (`en`) ou `skillsDir` em `ctx.skills` |
| Oito habilidades `SKILL.md` | Skills | `security-audit`, `secret-scan`, `dependency-audit`, `supply-chain-review`, `prompt-injection-review`, `threat-model`, `vuln-intel`, `incident-response` |
| Gate pré-instalação | Gate Policy | `vet.gate.policy: warn \| deny` retorna veredito estruturado |

## Configuração

As sete chaves mais usadas estão abaixo; as 14 chaves completas estão em [docs/configuration.md](docs/configuration.md).

| Chave | Padrão | Significado |
| --- | --- | --- |
| `language` | `'zh'` | Edição de habilidades montada: `zh` (`skills/`) ou `en` (`skills-en/`) |
| `skillsDir` | *(não definido)* | Diretório customizado que substitui as habilidades embutidas |
| `vet.enable` | `true` | Registra a ferramenta `plugin_vet` em `ctx.tools` |
| `vet.dataResponsibility` | `true` | Executa verificações determinísticas de responsabilidade de dados |
| `vet.externalScanners` | `true` | Prioriza resultados locais de `osv-scanner` ou `npm audit` quando disponíveis |
| `vet.gate.policy` | `'warn'` | Política do gate: `warn` ou `deny` |
| `vet.timeoutMs` | `15000` | Limite de tempo de busca e análise em milissegundos |

## Limites de segurança, permissões e limitações conhecidas

- **Permissões declaradas**: `files:read` e `network:fetch` (somente para baixar tarballs/metadados do GitHub). Não altera repositórios nem envia dados privados.
- **Veredito informativo vs. bloqueio**: `deny` retorna recusa estruturada sem interceptar diretamente `dsh plugin add`.
- **Escopo estático**: não executa código do pacote analisado; complementa a revisão humana.
- **Limites de recursos**: máximo de 800 arquivos, 256 KiB por arquivo e 64 MiB de extração total.

## Compatibilidade

| Dimensão | Requisito |
| --- | --- |
| DeepSeek Harness (pacote `provider/`) | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Peer Dependencies | `@deepseek-ai/dsh-skill-filesystem`, `@deepseek-ai/dsh-tools` |
| Ciclo de vida | Instalação transacional profile-bundle, ativa ao reiniciar perfil, suporta `dispose` |

## Extensões e uso avançado

- **Habilidades internas customizadas**: aponte `skillsDir` para o diretório `SKILL.md` da sua equipe.
- **Gate CI de cadeia de suprimentos**: execute `plugin_vet` com `vet.gate.policy: deny` em PRs.
- **Prioridade de raízes de habilidades**: menor rank vence: `project-dsh 100 < project-agents 200 < custom 300 < user-dsh 400 < user-agents 500`.

## FAQ

### Por que fornecer habilidades e ferramenta em vez de apenas um scanner?

O scanner executa verificações mecânicas repetíveis, enquanto as habilidades orientam triagem de falsos positivos, relato redigido e ordem de correção.

### `vet.gate.policy: deny` bloqueia automaticamente `dsh plugin add`?

Não. Retorna um veredito estruturado para que o instalador ou pipeline de CI aplique a decisão.

### Funciona sem `osv-scanner` ou `npm audit` instalados?

Sim. Não possui dependências externas e utiliza SBOM de lockfile e regras estáticas integradas (`builtin`).

### Posso ajustar verificações ou limites por ambiente?

Sim, via `vet.dataResponsibility: false`, `vet.timeoutMs` e `vet.maxFindingsPerCheck`.

## Ecossistema e interoperabilidade

- Complementa `dsh-plugin-check` unindo validação contratual e segurança de cadeia de suprimentos.
- Convive no mesmo perfil com `dsh-mask` e `dsh-permission-rules` sem colisões.
- Veja o catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

Repositório canônico: `PerryLink/dsh-security-pack`.

```sh
pnpm run check
pnpm run check:readmes
cd provider && pnpm test
```

Licença: [Apache-2.0](LICENSE).
