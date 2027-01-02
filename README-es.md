# dsh-security-pack

**Audita la cadena de suministro de un plugin antes de instalarlo en tu perfil.**

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Plugin comunitario sin afiliación con DeepSeek
<!-- /automd:compat -->

![Ejecución real de dsh-security-pack en terminal](docs/assets/dsh-security-pack-demo.gif)

*Reproducción real en terminal: `plugin_vet` ejecuta comprobaciones de licencia, SBOM, fijación de commits, patrones maliciosos y responsabilidad de datos, y muestra la tarjeta de riesgo en cinco dimensiones.*

## Descripción general

`dsh-security-pack` combina un paquete bilingüe de habilidades de auditoría de seguridad con una puerta de cadena de suministro previa a la instalación sin dependencias para DeepSeek Harness. Ocho habilidades `SKILL.md` guían el triaje y la remediación, mientras `provider/` registra `plugin_vet` para ejecutar comprobaciones estáticas deterministas y emitir un veredicto (`PASS` / `WARN` / `FAIL`).

Cada hallazgo automático cita la sección de habilidad correspondiente para facilitar el seguimiento manual.

## Inicio rápido

### 1. Instalación

```sh
dsh plugin --profile <name> add dsh-security-pack
```

### 2. Configurar la política de puerta (opcional)

Por defecto monta las habilidades `zh` con `vet.gate.policy: warn`. Cambia a `en` y `deny` para integraciones de CI o instaladores:

```yaml
- id: skill-pack-security
  name: dsh-security-pack
  config:
    language: en
    vet:
      gate:
        policy: deny
```

### 3. Ejecutar la primera revisión

Reinicia el perfil y pide al agente que inspeccione un `owner/repo` de GitHub o una ruta local:

> Ejecuta `plugin_vet` sobre `PerryLink/dsh-mask` y resume las comprobaciones de seguimiento usando las habilidades de seguridad citadas.

## Capacidades principales

- **Ocho habilidades bilingües de auditoría**: `security-audit`, `secret-scan`, `dependency-audit`, `supply-chain-review`, `prompt-injection-review`, `threat-model`, `vuln-intel` e `incident-response`.
- **Escáner previo sin dependencias (`plugin_vet`)**: inspecciona tarballs de GitHub o directorios locales con límites estrictos de tiempo, archivos y bytes extraídos, puntuando 5 dimensiones de 0 a 100.
- **SBOM y escáneres externos de vulnerabilidades**: extrae árboles de dependencias de pnpm/npm/yarn y adopta `osv-scanner` o `npm audit` si están disponibles localmente.
- **Fijación de commit SHA y patrones maliciosos**: detecta referencias sin SHA de 40 caracteres, scripts de instalación, dominios de exfiltración y cargas ofuscadas.
- **Auditoría determinista de responsabilidad de datos**: revisa seams sensibles sin control, endpoints salientes no declarados e inyección de prompts.
- **Benchmark verificado**: en 38 muestras logra Macro F1 `0.903`, Micro F1 `0.919` y FPR `0.000`.

## Cómo funciona

![Flujo de trabajo de dsh-security-pack](docs/assets/dsh-security-pack-flow-v5-light.svg)

Al iniciar Cordis, `provider/` monta la edición de idioma elegida en `ctx.skills` y registra `plugin_vet` en `ctx.tools` si `vet.enable` está activo. Complementa a `dsh-plugin-check` cubriendo la confianza del origen y la cadena de suministro.

## Comandos, herramientas e interfaz

| Superficie | Tipo | Propósito |
| --- | --- | --- |
| `plugin_vet` | Tool | Escáner previo de cadena de suministro (licencia / SBOM / commit pinning / patrones maliciosos / responsabilidad de datos / tarjeta de 5 ejes) |
| `skill-pack-security` | Skill Provider | Monta `skills/` (`zh`), `skills-en/` (`en`) o `skillsDir` en `ctx.skills` |
| Ocho habilidades `SKILL.md` | Skills | `security-audit`, `secret-scan`, `dependency-audit`, `supply-chain-review`, `prompt-injection-review`, `threat-model`, `vuln-intel`, `incident-response` |
| Puerta previa | Gate Policy | `vet.gate.policy: warn \| deny` devuelve un veredicto estructurado |

## Configuración

Las siete claves más frecuentes se muestran a continuación; las 14 claves completas están en [docs/configuration.md](docs/configuration.md).

| Clave | Predeterminado | Significado |
| --- | --- | --- |
| `language` | `'zh'` | Edición de habilidades montada: `zh` (`skills/`) o `en` (`skills-en/`) |
| `skillsDir` | *(sin definir)* | Directorio personalizado que reemplaza las habilidades integradas |
| `vet.enable` | `true` | Registra la herramienta `plugin_vet` en `ctx.tools` |
| `vet.dataResponsibility` | `true` | Ejecuta comprobaciones deterministas de responsabilidad de datos |
| `vet.externalScanners` | `true` | Prioriza resultados locales de `osv-scanner` o `npm audit` cuando existen |
| `vet.gate.policy` | `'warn'` | Política de puerta: `warn` o `deny` |
| `vet.timeoutMs` | `15000` | Presupuesto de tiempo por descarga y escaneo en milisegundos |

## Límites de seguridad, permisos y limitaciones conocidas

- **Permisos declarados**: `files:read` y `network:fetch` (solo para descargar tarballs/metadatos de GitHub). No modifica repositorios ni sube datos privados.
- **Veredicto informativo vs. bloqueo**: `deny` devuelve rechazo estructurado sin interceptar directamente `dsh plugin add`.
- **Alcance estático**: no ejecuta código del paquete objetivo; complementa la revisión humana.
- **Límites de recursos**: máximo 800 archivos, 256 KiB por archivo y 64 MiB de extracción total.

## Compatibilidad

| Dimensión | Requisito |
| --- | --- |
| DeepSeek Harness (paquete `provider/`) | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Peer Dependencies | `@deepseek-ai/dsh-skill-filesystem`, `@deepseek-ai/dsh-tools` |
| Ciclo de vida | Instalación transaccional profile-bundle, activación al reiniciar perfil, soporta `dispose` |

## Extensiones y uso avanzado

- **Habilidades internas personalizadas**: apunta `skillsDir` al directorio `SKILL.md` de tu equipo.
- **Puerta CI de cadena de suministro**: ejecuta `plugin_vet` con `vet.gate.policy: deny` en revisiones de PR.
- **Prioridad de raíces de habilidades**: menor rango gana: `project-dsh 100 < project-agents 200 < custom 300 < user-dsh 400 < user-agents 500`.

## FAQ

### ¿Por qué incluir habilidades y herramienta en lugar de solo un escáner?

El escáner aporta comprobaciones repetibles, mientras las habilidades guían el triaje de falsos positivos, el reporte redactado y el orden de remediación.

### ¿`vet.gate.policy: deny` bloquea automáticamente `dsh plugin add`?

No. Devuelve un veredicto estructurado que el instalador o la tubería de CI deben aplicar.

### ¿Funciona sin `osv-scanner` ni `npm audit` instalados?

Sí. No tiene dependencias externas y usa su SBOM de lockfile y reglas estáticas integradas (`builtin`).

### ¿Se pueden ajustar las comprobaciones o presupuestos por despliegue?

Sí, con `vet.dataResponsibility: false`, `vet.timeoutMs` y `vet.maxFindingsPerCheck`.

## Ecosistema e interoperabilidad

- Complementa a `dsh-plugin-check` cubriendo calidad contractual y seguridad de cadena de suministro.
- Convive en el mismo perfil con `dsh-mask` y `dsh-permission-rules` sin conflictos.
- Consulta el catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

Repositorio canónico: `PerryLink/dsh-security-pack`.

```sh
pnpm run check
pnpm run check:readmes
cd provider && pnpm test
```

Licencia: [Apache-2.0](LICENSE).
