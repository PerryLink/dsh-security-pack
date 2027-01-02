# dsh-security-pack

**Prüfe die Lieferkette eines Plugins, bevor es in dein Profil gelangt.**

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Community-Plugin, nicht mit DeepSeek verbunden
<!-- /automd:compat -->

![Realer Terminal-Durchlauf von dsh-security-pack](docs/assets/dsh-security-pack-demo.gif)

*Reale Terminal-Aufzeichnung: `plugin_vet` prüft Lizenz, SBOM, Commit-Pinning, Schad-Muster sowie Datenverantwortung und erzeugt die fünfdimensionale Risikokarte.*

## Überblick

`dsh-security-pack` vereint ein zweisprachiges Sicherheitsaudit-Skill-Paket mit einem abhängigkeitsfreien Pre-Install-Lieferketten-Gate für DeepSeek Harness. Acht `SKILL.md`-Audit-Skills leiten Triage und Behebung an, während `provider/` das Tool `plugin_vet` registriert, das deterministische statische Prüfungen ausführt und ein Urteil (`PASS` / `WARN` / `FAIL`) liefert.

Jeder automatisierte Fund verweist direkt auf den passenden Skill-Abschnitt.

## Schnellstart

### 1. Installation

```sh
dsh plugin --profile <name> add dsh-security-pack
```

### 2. Gate-Richtlinie konfigurieren (optional)

Standardmäßig sind `zh`-Skills und `vet.gate.policy: warn` aktiv. Für CI- oder Installer-Gates auf `en` und `deny` umstellen:

```yaml
- id: skill-pack-security
  name: dsh-security-pack
  config:
    language: en
    vet:
      gate:
        policy: deny
```

### 3. Erste Lieferkettenprüfung ausführen

Profil neu starten und den Agenten ein GitHub-`owner/repo` oder ein lokales Verzeichnis prüfen lassen:

> Führe `plugin_vet` auf `PerryLink/dsh-mask` aus und fasse Folgeprüfungen anhand der zitierten Sicherheits-Skills zusammen.

## Kernfunktionen

- **Acht zweisprachige Audit-Skills**: `security-audit`, `secret-scan`, `dependency-audit`, `supply-chain-review`, `prompt-injection-review`, `threat-model`, `vuln-intel` und `incident-response`.
- **Abhängigkeitsfreier Pre-Install-Scanner (`plugin_vet`)**: prüft GitHub-Tarballs oder lokale Pfade innerhalb strikter Zeit-, Datei- und Entpack-Budgets auf fünf Achsen (0–100 Punkte).
- **SBOM & externe Schwachstellen-Scanner**: liest Abhängigkeitsbäume aus pnpm/npm/yarn-Lockfiles und übernimmt lokal installierte `osv-scanner`- oder `npm audit`-Ergebnisse.
- **Unveränderliches Commit-SHA-Pinning & Schad-Muster**: erkennt ungepinnte Referenzen, Installationsskripte, Exfiltrationsdomains und verschleierte Payloads.
- **Deterministisches Datenverantwortungs-Audit**: prüft ungeschützte sensitive Seams, undeklarierte ausgehende Endpunkte und Prompt-Injections.
- **Verifizierter Benchmark**: auf 38 Proben Macro F1 `0.903`, Micro F1 `0.919`, FPR `0.000`.

## Funktionsweise

![Workflow von dsh-security-pack](docs/assets/dsh-security-pack-flow-v5-light.svg)

Beim Cordis-Start bindet `provider/` die gewählte Sprachversion in `ctx.skills` ein und registriert `plugin_vet` in `ctx.tools`, sofern `vet.enable` aktiv ist. Es ergänzt `dsh-plugin-check` um Herkunfts- und Lieferkettensicherheit.

## Befehle, Tools und UI

| Oberfläche | Typ | Zweck |
| --- | --- | --- |
| `plugin_vet` | Tool | Pre-Install-Lieferkettenscanner (Lizenz / SBOM / Commit-Pinning / Schad-Muster / Datenverantwortung / 5-Achsen-Risikokarte) |
| `skill-pack-security` | Skill Provider | Bindet `skills/` (`zh`), `skills-en/` (`en`) oder `skillsDir` in `ctx.skills` ein |
| Acht `SKILL.md`-Skills | Skills | `security-audit`, `secret-scan`, `dependency-audit`, `supply-chain-review`, `prompt-injection-review`, `threat-model`, `vuln-intel`, `incident-response` |
| Pre-Install-Gate | Gate Policy | `vet.gate.policy: warn \| deny` liefert ein strukturiertes Urteil |

## Konfiguration

Die sieben häufigsten Schlüssel stehen unten; alle 14 Schlüssel sind in [docs/configuration.md](docs/configuration.md) dokumentiert.

| Schlüssel | Standard | Bedeutung |
| --- | --- | --- |
| `language` | `'zh'` | Eingebundene Skill-Sprache: `zh` (`skills/`) oder `en` (`skills-en/`) |
| `skillsDir` | *(nicht gesetzt)* | Eigenes Verzeichnis zum Überschreiben der mitgelieferten Skills |
| `vet.enable` | `true` | Registriert das Tool `plugin_vet` in `ctx.tools` |
| `vet.dataResponsibility` | `true` | Aktiviert deterministische Datenverantwortungsprüfungen |
| `vet.externalScanners` | `true` | Nutzt bevorzugt lokale `osv-scanner`- oder `npm audit`-Funde |
| `vet.gate.policy` | `'warn'` | Gate-Richtlinie: `warn` oder `deny` |
| `vet.timeoutMs` | `15000` | Zeitbudget pro Abruf und Scan in Millisekunden |

## Sicherheitsgrenzen, Berechtigungen und bekannte Einschränkungen

- **Deklarierte Berechtigungen**: `files:read` und `network:fetch` (nur für GitHub-Tarballs/Metadaten). Keine Änderungen am Ziel-Repo, kein Upload privater Daten.
- **Hinweisend vs. erzwingend**: `deny` gibt ein strukturiertes Ablehnungsurteil zurück, fängt `dsh plugin add` aber nicht direkt ab.
- **Statischer Umfang**: führt keinen Zielpaket-Code aus; ergänzt die menschliche Sicherheitsprüfung.
- **Ressourcen-Leitplanken**: max. 800 Dateien, 256 KiB pro Datei, 64 MiB Gesamtentpackung.

## Kompatibilität

| Dimension | Anforderung |
| --- | --- |
| DeepSeek Harness (`provider/`-Paket) | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Peer-Abhängigkeiten | `@deepseek-ai/dsh-skill-filesystem`, `@deepseek-ai/dsh-tools` |
| Lebenszyklus | Transaktionale Profile-Bundle-Installation, aktiv nach Neustart, unterstützt `dispose` |

## Erweiterungen und fortgeschrittene Nutzung

- **Interne Audit-Skills**: `skillsDir` auf das eigene `SKILL.md`-Verzeichnis des Teams richten.
- **CI-Lieferketten-Gate**: `plugin_vet` mit `vet.gate.policy: deny` in PR-Checks ausführen.
- **Skill-Root-Priorität**: niedriger Rang gewinnt: `project-dsh 100 < project-agents 200 < custom 300 < user-dsh 400 < user-agents 500`.

## FAQ

### Warum sowohl Skills als auch ein Tool statt nur eines Scanners?

Der Scanner liefert wiederholbare mechanische Prüfungen, während Skills bei Fehlalarm-Triage, geschwärztem Reporting und Priorisierung helfen.

### Blockiert `vet.gate.policy: deny` automatisch `dsh plugin add`?

Nein. Es liefert ein strukturiertes Urteil, das Installer oder CI durchsetzen.

### Funktioniert es ohne installiertes `osv-scanner` oder `npm audit`?

Ja. Ohne externe Abhängigkeiten greift es auf integriertes Lockfile-SBOM und statische Regeln zurück (`builtin`).

### Lassen sich Prüfungen oder Budgets pro Umgebung anpassen?

Ja, über `vet.dataResponsibility: false`, `vet.timeoutMs` und `vet.maxFindingsPerCheck`.

## Ökosystem und Interoperabilität

- Ergänzt `dsh-plugin-check` für Vertragsqualität und Lieferkettensicherheit Seite an Seite.
- Lässt sich kollisionsfrei mit `dsh-mask` und `dsh-permission-rules` im selben Profil nutzen.
- Vollständiger Katalog in [docs/family.md](docs/family.md).

## Entwicklung und Lizenz

Kanonisches Repository: `PerryLink/dsh-security-pack`.

```sh
pnpm run check
pnpm run check:readmes
cd provider && pnpm test
```

Lizenz: [Apache-2.0](LICENSE).
