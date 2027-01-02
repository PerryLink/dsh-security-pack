# Screenshot Storyboard — `dsh-security-pack`

- **Target Surface**: Real `plugin_vet` terminal replay + workflow diagram
- **Existing Verified Assets (Keep Untouched)**:
  - `docs/assets/dsh-security-pack-demo.gif` — real `plugin_vet` terminal replay assembling license, SBOM, commit pinning, malicious patterns, data responsibility, and five-dimension risk card
  - `docs/assets/dsh-security-pack-flow-v5-light.svg` — Cordis startup, skill mounting, and pre-install gate flow diagram
  - `docs/demos/` — existing recorded demo artifacts

## Shot Plan (1440×900, Sanitized)

1. **Hero Terminal Replay (`docs/assets/dsh-security-pack-demo.gif`)**
   - **Goal**: Show `plugin_vet` inspecting a public plugin repository and rendering the five-dimension risk card (`PASS` / `WARN` / `FAIL`) with skill-section citations.
2. **Gate & Skill Architecture (`docs/assets/dsh-security-pack-flow-v5-light.svg`)**
   - **Goal**: Show how `provider/` mounts the 8 skills into `ctx.skills` and registers `plugin_vet` into `ctx.tools` alongside `dsh-plugin-check`.
