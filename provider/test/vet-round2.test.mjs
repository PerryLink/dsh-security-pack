// Round-2 regressions for the remaining dsh-security-pack findings.
import assert from 'node:assert/strict'
import test from 'node:test'
import { commitLockCheck, maintenanceCheck } from '../lib/vet/checks.js'
import { dataResponsibilityFindings } from '../lib/vet/data-responsibility.js'
import { resolveVetConfig } from '../lib/vet/config.js'

const config = resolveVetConfig({})
const manifest = (overrides = {}) => ({
  name: 'fixture', version: '1.0.0', license: 'MIT',
  scripts: {}, dependencies: {}, devDependencies: {}, optionalDependencies: {}, peerDependencies: {},
  repository: '', description: 'fixture package', present: true, ...overrides,
})
const lock = { kind: null, lockfile: null, lockfileVersion: '', entries: new Map(), hasIntegrity: false }
const target = { kind: 'local-path', resolved: '/fixture', ref: '' }
const inputs = (files, manifestOverrides = {}, extra = {}) => ({
  files, manifest: manifest(manifestOverrides), lock, github: null, npm: null, target,
  config, lang: 'en', localHead: '', now: Date.now(), ...extra,
})

test('install docs without @ref are flagged as unpinned, ordinary source links are not', () => {
  const files = [
    { path: 'README.md', text: 'dsh plugin add github:owner/repo\n', binary: false, skipped: null },
    { path: 'docs/source.md', text: 'see https://github.com/owner/repo.git for source\n', binary: false, skipped: null },
  ]
  const check = commitLockCheck(inputs(files))
  const unpinned = check.findings.filter(f => f.message.includes('install-doc reference'))
  assert.equal(unpinned.length, 1)
  assert.match(unpinned[0].message, /no ref: default branch/)
  assert.equal(unpinned[0].location, 'README.md:1')
})

test('manifest git dependencies without a ref are penalized', () => {
  const check = commitLockCheck(inputs([], { dependencies: { dep: 'github:owner/repo' } }))
  const hit = check.findings.find(f => f.message.includes('git dependency'))
  assert.ok(hit)
  assert.equal(hit.level, 'fail')
  assert.match(hit.message, /no ref: default branch/)
})

test('data-responsibility gating evidence in a comment does not downgrade a seam warning', () => {
  const files = [{
    path: 'src/index.ts',
    text: "// project gating note only\nctx.on('agent/pre-step', () => {})\n",
    binary: false, skipped: null,
  }]
  const findings = dataResponsibilityFindings(files, 'fixture package', '', 'en', config)
  const seam = findings.filter(f => f.message.includes('sensitive seam'))
  assert.equal(seam.length, 1)
  assert.equal(seam[0].level, 'warn')
})

test('maintenance uses the npm publish time when available', () => {
  const now = Date.parse('2026-12-14T00:00:00Z')
  const npm = {
    exists: true, name: 'fixture', version: '1.0.0', license: 'MIT', gitHead: 'a'.repeat(40), repository: '',
    scripts: {}, dependencies: {}, devDependencies: {}, distIntegrity: 'sha512-x',
    timeModified: '2026-12-01T00:00:00Z', deprecated: '',
  }
  const check = maintenanceCheck(inputs([], {}, { npm, now }))
  assert.ok(check.findings.some(f => /published 13 days ago/.test(f.message)))
})