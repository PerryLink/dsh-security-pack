# dsh-security-pack

**Audita la cadena de suministro de un plugin antes de que entre en tu perfil.**

[简体中文](README.md) · [English](README.en.md) · **Español** · [Português](README.pt.md) · [हिन्दी](README.hi.md) · [Inicio rápido](#inicio-rápido) · [Configuración](#configuración) · [Preguntas frecuentes](#preguntas-frecuentes)

[![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-security-pack/verify.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-security-pack/actions/workflows/verify.yml) [![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-security-pack?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-security-pack?ref=badge) [![OpenSSF Scorecard](https://api.securityscorecards.dev/projects/github.com/PerryLink/dsh-security-pack/badge)](https://securityscorecards.dev/viewer/?uri=github.com/PerryLink/dsh-security-pack)

<!-- automd:compat -->
DSH `>=0.4.0-alpha.1 <0.5.0-0` (última verificación `0.4.0-alpha.1`) · Node `^22.19.0 || >=24.0.0` · Apache-2.0 · Plugin comunitario, sin afiliación con DeepSeek (el paquete anterior `@perrylink/dsh-skill-pack-security-provider` está obsoleto)
<!-- /automd:compat -->

![Ejecución real en terminal de dsh-security-pack](docs/assets/dsh-security-pack-demo.gif)

*Repetición real de terminal desde este repositorio: `plugin_vet` ejecuta comprobaciones de licencia, SBOM, fijación de commits, patrones maliciosos y responsabilidad de datos, y muestra línea a línea la tarjeta de riesgo en cinco dimensiones.*

## Descripción general

`dsh-security-pack` combina un paquete bilingüe de habilidades de auditoría de seguridad con una puerta de cadena de suministro previa a la instalación sin dependencias para DeepSeek Harness. Ocho habilidades `SKILL.md` enseñan triaje, informes redactados y orden de remediación, mientras que el paquete `provider/` registra `plugin_vet` para ejecutar comprobaciones estáticas deterministas y emitir un veredicto de riesgo en cinco dimensiones (`PASS` / `WARN` / `FAIL`).

Cada hallazgo automatizado cita la sección de habilidad correspondiente para que los agentes pasen limpiamente del cribado estático al seguimiento manual estructurado.

## Inicio rápido

### 1. Instalar

```sh
dsh plugin --profile <name> add dsh-security-pack
```

### 2. Configurar la política de puerta (opcional)

La configuración predeterminada monta la edición de habilidades `zh` con `vet.gate.policy: warn`. Cambia a habilidades en inglés y veredictos estrictos `deny` en el parche de tu perfil al integrarlo en CI o en una puerta de instalación:

```yaml
- id: skill-pack-security
  name: dsh-security-pack
  config:
    language: en
    vet:
      gate:
        policy: deny
```

### 3. Ejecuta tu primera revisión de cadena de suministro

Reinicia el perfil y pide al agente que inspeccione un `owner/repo` de GitHub o una ruta local de plugin:

> Ejecuta `plugin_vet` en `PerryLink/dsh-mask` y resume cualquier comprobación de seguimiento usando las habilidades de seguridad citadas.

## Capacidades principales

- **Ocho habilidades de auditoría bilingües**: cubre `security-audit`, `secret-scan`, `dependency-audit`, `supply-chain-review`, `prompt-injection-review`, `threat-model`, `vuln-intel` e `incident-response`, cada una por debajo de 300 líneas con referencias detalladas en `references/`.
- **Escáner previo a la instalación sin dependencias (`plugin_vet`)**: descarga una sola vez un tarball de GitHub o analiza un directorio local dentro de límites estrictos de tiempo, `AbortSignal`, cantidad de archivos y bytes extraídos, puntuando cinco dimensiones de 0 a 100 (licencia, procedencia, dependencias, scripts de compilación y mantenimiento).
- **SBOM y escáneres externos de vulnerabilidades**: extrae árboles de dependencias versionados desde lockfiles de pnpm, npm o yarn; adopta automáticamente la salida de `osv-scanner` o `npm audit` cuando están instalados localmente y etiqueta la fuente (`builtin` / `osv-scanner` / `npm-audit`).
- **Fijación de SHA de commit y detección de patrones maliciosos**: señala referencias mutables `@tag`/rama en lugar de SHAs de commit inmutables de 40 caracteres en manifiestos y workflows, y detecta scripts `preinstall`/`install`/`postinstall`, dominios de exfiltración y cargas útiles ofuscadas.
- **Auditoría determinista de responsabilidad de datos**: revisa listeners sin puerta en puntos sensibles (`agent/pre-step`, `tools/pre-execute`, `session/event`), endpoints salientes no declarados, cobertura descripción-comportamiento y cargas útiles de inyección de prompts incrustadas, citando `prompt-injection-review`.
- **Benchmark de detección verificado**: evaluado en `benchmark/RESULTS.md` sobre 38 muestras (20 maliciosas / 18 benignas): Macro F1 `0.903`, Micro F1 `0.919`, FPR `0.000` (`install-scripts` 1.000, `network-exfil` 0.800, `obfuscation` 0.909).

## Cómo funciona

![Flujo de trabajo de dsh-security-pack](docs/assets/dsh-security-pack-flow-v5-light.svg)

Al iniciar Cordis, `provider/` monta la edición de idioma seleccionada en `ctx.skills` mediante `@deepseek-ai/dsh-skill-filesystem` y registra `plugin_vet` en `ctx.tools` cuando `vet.enable` es verdadero. Al invocar `plugin_vet`, descarga o lee el objetivo dentro de los presupuestos de seguridad configurados, ejecuta todas las comprobaciones estáticas, puntúa cinco dimensiones de riesgo y emite un veredicto `PASS`, `WARN` o `FAIL`.

Complementa al validador oficial `dsh-plugin-check` (36 comprobaciones de contrato/calidad): `dsh-plugin-check` verifica si un plugin está bien formado, mientras que `plugin_vet` verifica si su origen y cadena de suministro son confiables.

## Comandos, herramientas e interfaz

| Superficie | Tipo | Propósito |
|---|---|---|
| `plugin_vet` | Herramienta | Escáner de cadena de suministro previo a la instalación (licencia / SBOM / fijación de commits / patrones maliciosos / responsabilidad de datos / tarjeta de riesgo de cinco dimensiones) con citas a habilidades |
| `skill-pack-security` | Proveedor de habilidades | Monta `skills/` (`zh`), `skills-en/` (`en`) o un `skillsDir` personalizado en `ctx.skills` |
| Ocho habilidades `SKILL.md` | Habilidades | `security-audit`, `secret-scan`, `dependency-audit`, `supply-chain-review`, `prompt-injection-review`, `threat-model`, `vuln-intel`, `incident-response` |
| Puerta previa a la instalación | Política de puerta | `vet.gate.policy: warn \| deny` devuelve un veredicto estructurado aplicado por el invocador o CI |

## Configuración

A continuación se muestran las siete claves más comunes; consulta [docs/configuration.md](docs/configuration.md) para ver las 14 claves y un ejemplo YAML completo.

| Clave | Valor predeterminado | Significado |
|---|---|---|
| `language` | `'zh'` | Edición de habilidades montada en `ctx.skills`: `zh` (`skills/`) o `en` (`skills-en/`) |
| `skillsDir` | *(sin definir)* | Directorio personalizado que reemplaza los directorios bilingües incluidos |
| `vet.enable` | `true` | Registra la herramienta `plugin_vet` en `ctx.tools` |
| `vet.dataResponsibility` | `true` | Ejecuta comprobaciones deterministas de responsabilidad de datos (puntos sensibles, divulgación de endpoints, inyecciones incrustadas) |
| `vet.externalScanners` | `true` | Prefiere hallazgos locales de `osv-scanner` o `npm audit` cuando están disponibles |
| `vet.gate.policy` | `'warn'` | Política de veredicto de puerta: `warn` (emite advertencia en FAIL) o `deny` (devuelve veredicto de denegación) |
| `vet.timeoutMs` | `15000` | Presupuesto de tiempo de espera por invocación para descarga y escaneo en milisegundos |

## Límites de seguridad, permisos y limitaciones

- **Permisos declarados**: `files:read` (para directorios de habilidades, rutas locales de paquetes y lockfiles) y `network:fetch` (solo al descargar tarballs y metadatos `owner/repo` de GitHub). Nunca modifica repositorios objetivo ni sube datos del usuario.
- **Bloqueo consultivo frente a bloqueo forzado**: establecer `vet.gate.policy: deny` devuelve un veredicto estructurado de denegación, pero `plugin_vet` no intercepta ni bloquea directamente el comando `dsh plugin add` del host; el instalador o CI debe aplicar el veredicto.
- **Alcance del análisis estático**: `plugin_vet` realiza comprobaciones estáticas deterministas sin ejecutar código del paquete objetivo; complementa en lugar de sustituir la revisión de seguridad humana.
- **Límites de recursos**: acotado por `vet.maxFiles` (800), `vet.maxFileBytes` (256 KiB) y `vet.maxExtractBytes` (64 MiB) para defenderse contra bombas de archivos y repositorios sobredimensionados.

## Compatibilidad

| Dimensión | Requisito |
|---|---|
| DeepSeek Harness (paquete `provider/`) | `>=0.4.0-alpha.1 <0.5.0-0` (verificado desde `0.1.2-rc.1` hasta `0.4.0-alpha.1`) |
| Node.js | `^22.19.0 \|\| >=24.0.0` |
| Dependencias peer | `@deepseek-ai/dsh-skill-filesystem`, `@deepseek-ai/dsh-tools` |
| Ciclo de vida | Instalación transaccional de paquete de perfil, se activa al reiniciar el perfil, admite `dispose` |

## Extensiones y uso avanzado

- **Habilidades internas de auditoría personalizadas**: apunta `skillsDir` al directorio `SKILL.md` de tu equipo para combinar guías internas de seguridad con el escáner integrado `plugin_vet`.
- **Puerta de cadena de suministro en CI**: invoca `plugin_vet` con `vet.gate.policy: deny` en comprobaciones de PR junto con `osv-scanner` o `npm audit` para bloquear plugins riesgosos antes del merge.
- **Frontmatter compatible entre ecosistemas**: el frontmatter de `SKILL.md` (`name`, `description`, `whenToUse`) usa el subconjunto portable compartido con habilidades de Claude Code; todo el contenido es original.
- **Prioridad de raíces de skills**: en conflictos de nombres, gana el rank menor: `project-dsh 100 < project-agents 200 < custom 300 < user-dsh 400 < user-agents 500`; custom 300 es la capa registrada por el plugin (como el `provider/` opcional), no una raíz de disco.

## Preguntas frecuentes

### ¿Por qué incluir tanto habilidades como una herramienta en lugar de solo un escáner?

Un escáner ejecuta comprobaciones mecánicas repetibles, mientras que las habilidades guían la interpretación, el triaje de falsos positivos, los informes redactados y el orden de remediación. `plugin_vet` automatiza el subconjunto estático y enlaza cada hallazgo con la sección de habilidad correspondiente.

### ¿`vet.gate.policy: deny` bloquea automáticamente `dsh plugin add`?

No. La herramienta devuelve un veredicto estructurado de denegación sin interceptar la CLI del host; tu instalador, flujo de aprobación o paso de CI aplica la decisión.

### ¿Funciona sin `osv-scanner` ni `npm audit` instalados?

Sí. `plugin_vet` tiene cero dependencias en tiempo de ejecución y recurre a su SBOM integrado basado en lockfiles y comprobaciones estáticas, reportando `builtin` como fuente de vulnerabilidades.

### ¿Puedo desactivar comprobaciones específicas o ajustar presupuestos por despliegue?

Sí. Establece `vet.dataResponsibility: false` para omitir comprobaciones de responsabilidad de datos, o ajusta `vet.timeoutMs` y `vet.maxFindingsPerCheck`; consulta [docs/configuration.md](docs/configuration.md) para ver las 14 claves.

## Ecosistema e interoperabilidad

- Se empareja con `dsh-plugin-check` para que la validación de contratos y la auditoría de cadena de suministro funcionen lado a lado.
- Se compone limpiamente en el mismo perfil con [dsh-mask](https://github.com/PerryLink/dsh-mask) y [dsh-permission-rules](https://github.com/PerryLink/dsh-permission-rules) sin colisiones de nombres de herramientas ni servicios.
- Consulta los 99 plugins de la familia en [docs/family.md](docs/family.md).

## Desarrollo y licencia

Repositorio canónico: [PerryLink/dsh-security-pack](https://github.com/PerryLink/dsh-security-pack) ([espejo en Gitee](https://gitee.com/perrylink/dsh-security-pack)). Informa incidencias en [Issues](https://github.com/PerryLink/dsh-security-pack/issues).

```sh
pnpm run check
pnpm run check:readmes
cd provider && pnpm test
```

Licencia: [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
