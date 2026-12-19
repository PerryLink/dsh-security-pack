import test from 'node:test'
import assert from 'node:assert/strict'
import {
  assertSecurityPipelineOrder,
  detectSecurityRuleHits,
  diffMcpToolPin,
  isProtectedSecurityLockPath,
  isWaiverActive,
} from '../src/v2-pipeline.ts'

test('assertSecurityPipelineOrder enforces security-pack before dsh-mask', () => {
  assert.doesNotThrow(() => assertSecurityPipelineOrder(['dsh-security-pack', 'dsh-mask']))
  assert.throws(() => assertSecurityPipelineOrder(['dsh-mask', 'dsh-security-pack']), /BEFORE dsh-mask/)
})

test('detectSecurityRuleHits catches PowerShell obfuscation and honors expiring waivers', () => {
  const hits = detectSecurityRuleHits('powershell -EncodedCommand SQBFAFgA')
  assert.ok(hits.includes('ps-encoded-command'))

  const waived = detectSecurityRuleHits(
    'powershell -EncodedCommand SQBFAFgA',
    [{ ruleId: 'ps-encoded-command', scope: 'test', expiresAtIso: '2099-01-01T00:00:00Z', reason: 'approved' }],
  )
  assert.equal(waived.includes('ps-encoded-command'), false)
  assert.equal(isWaiverActive({ ruleId: 'x', scope: 's', expiresAtIso: '2020-01-01T00:00:00Z', reason: 'old' }), false)
})

test('MCP tool pinning distinguishes breaking vs minor diff and locks control-plane path', () => {
  assert.equal(isProtectedSecurityLockPath('.dsh/security-lock.json'), true)
  const base = { name: 'fetch', description: 'Fetch URL', inputSchema: { type: 'object' }, permissions: ['net'] }
  const minor = { ...base, description: 'Fetch a webpage URL' }
  const breaking = { ...base, permissions: ['net', 'fs:write'] }
  assert.equal(diffMcpToolPin(base, minor).severity, 'minor')
  assert.equal(diffMcpToolPin(base, breaking).severity, 'breaking')
})
