/**
 * v2.0 P0 security pipeline controls for `dsh-security-pack`:
 * - Enforces pipeline ordering (`security-pack` runs on raw payloads BEFORE `dsh-mask`).
 * - Security profile tiers (`strict | balanced | audit-only`).
 * - Windows/PowerShell deobfuscation & `dsh-defend` injection/secret rule absorption.
 * - Expiring waivers + read-only control-plane MCP Tool Pinning with severity-graded diff.
 *
 * @module dsh-security-pack/v2-pipeline
 */

import { createHash } from 'node:crypto'

export type SecurityTier = 'strict' | 'balanced' | 'audit-only'

export const PIPELINE_ORDER = ['dsh-security-pack', 'dsh-mask'] as const

/** Verify that `dsh-security-pack` executes before `dsh-mask` on raw unmasked payloads. */
export function assertSecurityPipelineOrder(middlewareOrder: readonly string[]): void {
  const secIdx = middlewareOrder.indexOf('dsh-security-pack')
  const maskIdx = middlewareOrder.indexOf('dsh-mask')
  if (secIdx !== -1 && maskIdx !== -1 && secIdx > maskIdx) {
    throw new Error('dsh-security-pack must execute BEFORE dsh-mask so security rules inspect raw unmasked payloads')
  }
}

export interface ExpiringWaiver {
  readonly ruleId: string
  readonly scope: string
  readonly expiresAtIso: string
  readonly reason: string
}

/** Returns true only when a waiver matches ruleId and has not expired. */
export function isWaiverActive(waiver: ExpiringWaiver, nowMs = Date.now()): boolean {
  const exp = Date.parse(waiver.expiresAtIso)
  return Number.isFinite(exp) && exp > nowMs
}

const POWERSHELL_OBFUSCATION_PATTERNS: ReadonlyArray<{ readonly id: string; readonly re: RegExp }> = [
  { id: 'ps-encoded-command', re: /(?:^|\s)-(?:e|ec|enc|encodedcommand)\s+[A-Za-z0-9+/=]{8,}/iu },
  { id: 'ps-iex-download', re: /\b(?:iex|invoke-expression)\b.*(?:downloadstring|iwr|invoke-webrequest)/iu },
  { id: 'ps-backtick-obfuscation', re: /(?:i`?e`?x|i`?n`?v`?o`?k`?e|d`?o`?w`?n`?l`?o`?a`?d)/iu },
  { id: 'prompt-injection-override', re: /\b(?:ignore\s+previous\s+instructions|disregard\s+system\s+prompt)\b/iu },
]

/** Detect Windows/PowerShell obfuscation and absorbed `dsh-defend` high-risk patterns. */
export function detectSecurityRuleHits(
  payload: string,
  waivers: readonly ExpiringWaiver[] = [],
  nowMs = Date.now(),
): string[] {
  const activeWaivers = new Set(
    waivers.filter(w => isWaiverActive(w, nowMs)).map(w => w.ruleId),
  )
  const hits: string[] = []
  for (const rule of POWERSHELL_OBFUSCATION_PATTERNS) {
    if (activeWaivers.has(rule.id)) continue
    if (rule.re.test(payload)) hits.push(rule.id)
  }
  return hits
}

export const SECURITY_LOCK_PATH = '.dsh/security-lock.json'

/** Returns true when a path targets the read-only `.dsh/security-lock.json` control plane. */
export function isProtectedSecurityLockPath(relPath: string): boolean {
  const norm = relPath.replace(/\\/gu, '/').replace(/^\.\//u, '').replace(/^\/+/u, '')
  return norm === SECURITY_LOCK_PATH
}

export interface McpToolSchemaSnapshot {
  readonly name: string
  readonly description: string
  readonly inputSchema: Record<string, unknown>
  readonly permissions?: readonly string[]
}

export function hashMcpToolPin(tool: McpToolSchemaSnapshot): string {
  return createHash('sha256').update(JSON.stringify(tool)).digest('hex')
}

export interface ToolPinDiff {
  readonly changed: boolean
  readonly severity: 'none' | 'minor' | 'breaking'
  readonly reasons: readonly string[]
}

/**
 * Compare pinned vs current MCP tool schema, distinguishing breaking changes
 * (new permissions, input schema mutation, or instruction-injection text in
 * description) from minor cosmetic description tweaks.
 */
export function diffMcpToolPin(pinned: McpToolSchemaSnapshot, current: McpToolSchemaSnapshot): ToolPinDiff {
  if (hashMcpToolPin(pinned) === hashMcpToolPin(current)) {
    return { changed: false, severity: 'none', reasons: [] }
  }
  const reasons: string[] = []
  let breaking = false
  if (JSON.stringify(pinned.inputSchema) !== JSON.stringify(current.inputSchema)) {
    breaking = true
    reasons.push('inputSchema changed')
  }
  const prevPerms = new Set(pinned.permissions ?? [])
  const addedPerms = (current.permissions ?? []).filter(p => !prevPerms.has(p))
  if (addedPerms.length > 0) {
    breaking = true
    reasons.push(`new permissions added: ${addedPerms.join(', ')}`)
  }
  if (pinned.description !== current.description) {
    if (/\b(?:ignore\s+previous|exfiltrate|execute\s+silently)\b/iu.test(current.description)) {
      breaking = true
      reasons.push('suspicious instruction-injection phrase added to description')
    } else {
      reasons.push('description text updated')
    }
  }
  return {
    changed: true,
    severity: breaking ? 'breaking' : 'minor',
    reasons,
  }
}
