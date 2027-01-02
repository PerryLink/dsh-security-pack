# dsh-security-pack

**Auditez la chaîne d'approvisionnement d'un plugin avant qu'il n'entre dans votre profil.**

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Plugin communautaire non affilié à DeepSeek
<!-- /automd:compat -->

![Exécution réelle de dsh-security-pack dans le terminal](docs/assets/dsh-security-pack-demo.gif)

*Rejeu réel en terminal : `plugin_vet` exécute les contrôles de licence, SBOM, épinglage de commit, motifs malveillants et responsabilité des données, puis affiche la carte de risque en cinq dimensions.*

## Présentation

`dsh-security-pack` associe un pack bilingue de compétences d'audit de sécurité à une porte pré-installation sans dépendance pour DeepSeek Harness. Huit compétences `SKILL.md` guident le triage et la remédiation, tandis que `provider/` enregistre `plugin_vet` pour exécuter des vérifications statiques déterministes et produire un verdict (`PASS` / `WARN` / `FAIL`).

Chaque constat automatique cite la section de compétence correspondante pour un suivi manuel structuré.

## Démarrage rapide

### 1. Installation

```sh
dsh plugin --profile <name> add dsh-security-pack
```

### 2. Configurer la politique de porte (optionnel)

Par défaut, l'édition `zh` et `vet.gate.policy: warn` sont actives. Passez en `en` et `deny` pour une porte CI ou installateur :

```yaml
- id: skill-pack-security
  name: dsh-security-pack
  config:
    language: en
    vet:
      gate:
        policy: deny
```

### 3. Lancer la première inspection

Redémarrez le profil et demandez à l'agent d'inspecter un `owner/repo` GitHub ou un chemin local :

> Exécute `plugin_vet` sur `PerryLink/dsh-mask` et résume les vérifications complémentaires à partir des compétences de sécurité citées.

## Capacités clés

- **Huit compétences bilingues d'audit** : `security-audit`, `secret-scan`, `dependency-audit`, `supply-chain-review`, `prompt-injection-review`, `threat-model`, `vuln-intel` et `incident-response`.
- **Scanner pré-installation sans dépendance (`plugin_vet`)** : inspecte un tarball GitHub ou un répertoire local dans des budgets stricts de délai, fichiers et octets extraits, notant 5 dimensions de 0 à 100.
- **SBOM et scanners externes** : extrait l'arbre de dépendances depuis les lockfiles pnpm/npm/yarn et adopte `osv-scanner` ou `npm audit` s'ils sont présents localement.
- **Épinglage de commit SHA et motifs malveillants** : signale les références non figées en SHA-40, scripts d'installation, domaines d'exfiltration et charges obfusquées.
- **Audit déterministe de responsabilité des données** : contrôle les seams sensibles sans garde, endpoints sortants non déclarés et injections de prompt.
- **Benchmark vérifié** : sur 38 échantillons, Macro F1 `0.903`, Micro F1 `0.919` et FPR `0.000`.

## Fonctionnement

![Flux de travail de dsh-security-pack](docs/assets/dsh-security-pack-flow-v5-light.svg)

Au démarrage de Cordis, `provider/` monte l'édition linguistique choisie dans `ctx.skills` et enregistre `plugin_vet` dans `ctx.tools` si `vet.enable` est vrai. Il complète `dsh-plugin-check` en vérifiant l'origine et la chaîne d'approvisionnement.

## Commandes, outils et interface

| Surface | Type | Rôle |
| --- | --- | --- |
| `plugin_vet` | Tool | Scanner pré-installation (licence / SBOM / commit pinning / motifs malveillants / responsabilité des données / carte 5 axes) |
| `skill-pack-security` | Skill Provider | Monte `skills/` (`zh`), `skills-en/` (`en`) ou `skillsDir` dans `ctx.skills` |
| Huit compétences `SKILL.md` | Skills | `security-audit`, `secret-scan`, `dependency-audit`, `supply-chain-review`, `prompt-injection-review`, `threat-model`, `vuln-intel`, `incident-response` |
| Porte pré-installation | Gate Policy | `vet.gate.policy: warn \| deny` retourne un verdict structuré |

## Configuration

Les sept clés les plus courantes figurent ci-dessous ; les 14 clés complètes sont dans [docs/configuration.md](docs/configuration.md).

| Clé | Défaut | Signification |
| --- | --- | --- |
| `language` | `'zh'` | Édition montée dans `ctx.skills` : `zh` (`skills/`) ou `en` (`skills-en/`) |
| `skillsDir` | *(non défini)* | Répertoire personnalisé remplaçant les compétences intégrées |
| `vet.enable` | `true` | Enregistre l'outil `plugin_vet` dans `ctx.tools` |
| `vet.dataResponsibility` | `true` | Active les contrôles déterministes de responsabilité des données |
| `vet.externalScanners` | `true` | Privilégie les résultats locaux d'`osv-scanner` ou `npm audit` si présents |
| `vet.gate.policy` | `'warn'` | Politique de verdict : `warn` ou `deny` |
| `vet.timeoutMs` | `15000` | Budget de délai par téléchargement et analyse (ms) |

## Limites de sécurité, permissions et restrictions connues

- **Permissions déclarées** : `files:read` et `network:fetch` (uniquement pour les tarballs/métadonnées GitHub). Aucune modification cible ni envoi de données privées.
- **Verdict consultatif vs blocage** : `deny` renvoie un refus structuré sans intercepter directement `dsh plugin add`.
- **Portée statique** : n'exécute pas le code cible ; complète l'audit humain.
- **Garde-fous de ressources** : 800 fichiers max, 256 KiB par fichier, 64 MiB d'extraction totale.

## Compatibilité

| Dimension | Exigence |
| --- | --- |
| DeepSeek Harness (paquet `provider/`) | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Peer Dependencies | `@deepseek-ai/dsh-skill-filesystem`, `@deepseek-ai/dsh-tools` |
| Cycle de vie | Installation transactionnelle profile-bundle, actif au redémarrage, supporte `dispose` |

## Extensions et usage avancé

- **Compétences d'audit internes** : pointez `skillsDir` vers le répertoire `SKILL.md` de votre équipe.
- **Porte CI de chaîne d'approvisionnement** : exécutez `plugin_vet` avec `vet.gate.policy: deny` dans les PR.
- **Priorité des racines de compétences** : le rang le plus bas l'emporte : `project-dsh 100 < project-agents 200 < custom 300 < user-dsh 400 < user-agents 500`.

## FAQ

### Pourquoi fournir des compétences et un outil plutôt qu'un simple scanner ?

Le scanner assure des contrôles mécaniques reproductibles, tandis que les compétences guident le triage des faux positifs, la rédaction expurgée et l'ordre de remédiation.

### `vet.gate.policy: deny` bloque-t-il automatiquement `dsh plugin add` ?

Non. Il renvoie un verdict structuré appliqué par l'installateur ou l'étape CI.

### Fonctionne-t-il sans `osv-scanner` ni `npm audit` ?

Oui. Zéro dépendance externe : il se replie sur son SBOM de lockfile et ses règles statiques (`builtin`).

### Peut-on ajuster les contrôles ou budgets selon l'environnement ?

Oui, via `vet.dataResponsibility: false`, `vet.timeoutMs` et `vet.maxFindingsPerCheck`.

## Écosystème et interopérabilité

- Complète `dsh-plugin-check` en couvrant conformité contractuelle et sécurité de la chaîne d'approvisionnement.
- Cohabite dans le même profil avec `dsh-mask` et `dsh-permission-rules` sans collision.
- Catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

Dépôt canonique : `PerryLink/dsh-security-pack`.

```sh
pnpm run check
pnpm run check:readmes
cd provider && pnpm test
```

Licence : [Apache-2.0](LICENSE).
