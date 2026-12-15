/**
 * Dependency-vulnerability scanner Provider seam.
 *
 * The `sbom` check can hand its dependency evidence to an external scanner
 * (`osv-scanner` or `npm audit`) when that CLI is present, and degrade to the
 * built-in zero-dependency tree scan otherwise. Every scanner declares its
 * `source`, so the report never misattributes findings. Probing is
 * "detect → use → graceful degrade": any spawn failure (CLI absent, sandbox
 * restriction, non-zero exit, unparseable output) resolves to an unavailable
 * scanner instead of throwing.
 *
 * @module dsh-security-pack/vet/scanners
 */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
/** Spawn a CLI, capture output, and always settle (error/timeout → null code). */
function runCommand(bin, args, cwd, timeoutMs, signal) {
    return new Promise((resolve) => {
        let child;
        try {
            child = spawn(bin, args, { cwd, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
        }
        catch {
            resolve({ code: null, stdout: '', stderr: 'spawn threw' });
            return;
        }
        let stdout = '';
        let stderr = '';
        let settled = false;
        const finish = (code) => {
            if (settled)
                return;
            settled = true;
            clearTimeout(timer);
            resolve({ code, stdout, stderr });
        };
        const timer = setTimeout(() => {
            try {
                child.kill();
            }
            catch { /* already exited */ }
            finish(null);
        }, timeoutMs);
        const onAbort = () => { try {
            child.kill();
        }
        catch { /* already exited */ } };
        signal?.addEventListener('abort', onAbort, { once: true });
        child.stdout?.on('data', (chunk) => { stdout += chunk.toString('utf8'); });
        child.stderr?.on('data', (chunk) => { stderr += chunk.toString('utf8'); });
        child.on('error', () => finish(null));
        child.on('close', (code) => finish(code));
    });
}
/** Parse osv-scanner's `--format json` output into issues. */
function parseOsvJson(text) {
    try {
        const parsed = JSON.parse(text);
        const issues = [];
        for (const result of parsed.results ?? []) {
            for (const pkg of result.packages ?? []) {
                const name = pkg.package?.name ?? 'unknown';
                const version = pkg.package?.version;
                for (const vuln of pkg.vulnerabilities ?? []) {
                    issues.push({
                        id: vuln.id,
                        package: name,
                        version,
                        severity: osvSeverity(vuln),
                        title: vuln.summary ?? vuln.id ?? 'vulnerability',
                    });
                }
            }
        }
        return issues;
    }
    catch {
        return [];
    }
}
/** Round a CVSS base score up to one decimal as specified by CVSS v3.1. */
function roundUp1(value) {
    return Math.ceil((value - Number.EPSILON) * 10) / 10;
}
/** Compute a CVSS v3.x base score from a vector string; undefined when unsupported. */
function cvss3BaseScore(vector) {
    if (!/^CVSS:3\.[01]\//.test(vector))
        return undefined;
    const metrics = new Map();
    for (const part of vector.split('/').slice(1)) {
        const [key, value] = part.split(':');
        if (key !== undefined && value !== undefined)
            metrics.set(key, value);
    }
    const pick = (key, weights) => {
        const value = metrics.get(key);
        return value === undefined ? undefined : weights[value];
    };
    const av = pick('AV', { N: 0.85, A: 0.62, L: 0.55, P: 0.2 });
    const ac = pick('AC', { L: 0.77, H: 0.44 });
    const scope = metrics.get('S') ?? 'U';
    if (scope !== 'U' && scope !== 'C')
        return undefined;
    const pr = pick('PR', scope === 'C' ? { N: 0.85, L: 0.68, H: 0.5 } : { N: 0.85, L: 0.62, H: 0.27 });
    const ui = pick('UI', { N: 0.85, R: 0.62 });
    const cia = (key) => pick(key, { H: 0.56, L: 0.22, N: 0 });
    const c = cia('C');
    const i = cia('I');
    const a = cia('A');
    if (av === undefined || ac === undefined || pr === undefined || ui === undefined || c === undefined || i === undefined || a === undefined)
        return undefined;
    const iss = 1 - (1 - c) * (1 - i) * (1 - a);
    const impact = scope === 'U'
        ? 6.42 * iss
        : 7.52 * (iss - 0.029) - 3.25 * Math.pow(iss - 0.02, 15);
    if (impact <= 0)
        return 0;
    const exploitability = 8.22 * av * ac * pr * ui;
    return Math.min(10, roundUp1(Math.min(impact + exploitability, 10)));
}
/** Map osv-scanner severity metadata to our severity vocabulary. */
function osvSeverity(vuln) {
    const reported = vuln.database_specific?.severity?.trim().toLowerCase();
    if (reported === 'critical')
        return 'critical';
    if (reported === 'high')
        return 'high';
    if (reported === 'moderate' || reported === 'medium')
        return 'moderate';
    if (reported === 'low')
        return 'low';
    let score;
    for (const entry of vuln.severity ?? []) {
        const raw = entry.score ?? '';
        const numeric = /^\d+(?:\.\d+)?$/.test(raw.trim()) ? Number.parseFloat(raw) : undefined;
        const cvss = numeric ?? cvss3BaseScore(raw);
        if (cvss !== undefined && Number.isFinite(cvss)) {
            score = cvss;
            break;
        }
    }
    if (score === undefined)
        return 'unknown';
    if (score >= 9)
        return 'critical';
    if (score >= 7)
        return 'high';
    if (score >= 4)
        return 'moderate';
    return 'low';
}
/** Parse `npm audit --json` output into issues. */
function parseNpmAuditJson(text) {
    try {
        const parsed = JSON.parse(text);
        const issues = [];
        for (const [key, vuln] of Object.entries(parsed.vulnerabilities ?? {})) {
            const via = vuln.via ?? [];
            const advisory = via.find((entry) => typeof entry === 'object' && entry !== null);
            const title = advisory?.title ?? (typeof via[0] === 'string' ? via[0] : key);
            issues.push({
                id: typeof advisory?.url === 'string' ? advisory.url.split('/').pop() : undefined,
                package: vuln.name ?? key,
                version: vuln.range,
                severity: npmSeverity(vuln.severity),
                title,
            });
        }
        return issues;
    }
    catch {
        return [];
    }
}
/** Normalize npm audit severity strings. */
function npmSeverity(severity) {
    if (severity === 'critical')
        return 'critical';
    if (severity === 'high')
        return 'high';
    if (severity === 'moderate')
        return 'moderate';
    if (severity === 'low')
        return 'low';
    return 'unknown';
}
/** Lockfile filenames that external scanners can operate on. */
const LOCKFILES = ['package-lock.json', 'npm-shrinkwrap.json', 'pnpm-lock.yaml', 'yarn.lock'];
function hasLockfile(dir) {
    return LOCKFILES.some(name => existsSync(join(dir, name)));
}
/** osv-scanner adapter: detects the CLI, scans the directory. */
export const osvScanner = {
    source: 'osv-scanner',
    label: 'OSV-Scanner',
    async probe(dir, timeoutMs, signal) {
        if (!hasLockfile(dir))
            return false;
        const result = await runCommand('osv-scanner', ['--version'], dir, timeoutMs, signal);
        return result.code === 0 && result.stdout.length > 0;
    },
    async scan(dir, timeoutMs, signal) {
        // `osv-scanner scan` (newer) falls back to the legacy flag-less form.
        const attempts = [
            ['scan', '--format', 'json', '--recursive', '.'],
            ['--format', 'json', '--recursive', '.'],
        ];
        for (const args of attempts) {
            const result = await runCommand('osv-scanner', args, dir, timeoutMs, signal);
            if (result.code === 0 || result.stdout.trim() !== '') {
                return parseOsvJson(result.stdout);
            }
        }
        return [];
    },
};
/** npm-audit adapter: detects a lockfile + the npm CLI, runs `npm audit`. */
export const npmAuditScanner = {
    source: 'npm-audit',
    label: 'npm audit',
    async probe(dir, timeoutMs, signal) {
        if (!hasLockfile(dir))
            return false;
        const result = await runCommand('npm', ['--version'], dir, timeoutMs, signal);
        return result.code === 0 && result.stdout.length > 0;
    },
    async scan(dir, timeoutMs, signal) {
        const result = await runCommand('npm', ['audit', '--json'], dir, timeoutMs, signal);
        if (result.stdout.trim() === '')
            return [];
        return parseNpmAuditJson(result.stdout);
    },
};
/**
 * Probe the external scanners in preference order and return the first that is
 * available, or a `builtin` result (always available) when none is.
 * @param dir - the local target directory to scan (external scanners need it).
 * @param timeoutMs - per-CLI probe/scan timeout.
 * @param signal - caller abort signal (the tool-call signal).
 * @returns a result whose `source` names the effective scanner.
 */
export async function probeDependencyScanner(dir, timeoutMs, signal) {
    for (const scanner of [osvScanner, npmAuditScanner]) {
        try {
            if (await scanner.probe(dir, timeoutMs, signal)) {
                const issues = await scanner.scan(dir, timeoutMs, signal);
                return { source: scanner.source, available: true, issues };
            }
        }
        catch {
            // Any probe/scan failure degrades to the next scanner (then builtin).
        }
    }
    return { source: 'builtin', available: true, issues: [] };
}
