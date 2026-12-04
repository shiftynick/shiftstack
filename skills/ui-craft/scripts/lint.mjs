#!/usr/bin/env node
/*
 * ui-craft lint: one entry point for the mechanical checks.
 *
 * Runs Hallmark's sloplint (static tier, plus the render tier with --render or --url) and, in
 * Marketing mode, taste-skill's copy-lint. Translates every finding to a ui-craft rule ID
 * (references/gate-map.md), regrades it by the ui-craft tier (references/base-rules.md and
 * references/marketing.md), applies waivers from .design/waivers.json, and prints one report.
 *
 * usage: node lint.mjs <file-or-dir ...> [--mode mkt|app] [--scope component] [--stage hero]
 *                      [--render] [--url http://localhost:3000/route] [--genre <genre>]
 *                      [--no-copy] [--json]
 * exit: 0 nothing open · 1 an open FAIL or REFLEX · 2 usage error or a checker crashed
 */
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const HERE = dirname(fileURLToPath(import.meta.url));
const REFS = join(HERE, '..', 'references');
const GENRES = ['editorial', 'modern-minimal', 'atmospheric', 'playful'];

// ---------- arguments
const args = process.argv.slice(2);
const opts = { mode: null, scope: null, stage: null, render: false, urls: [], genre: null, copy: true, json: false, paths: [] };
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--mode') opts.mode = args[++i];
  else if (a === '--scope') opts.scope = args[++i];
  else if (a === '--stage') opts.stage = args[++i];
  else if (a === '--render') opts.render = true;
  else if (a === '--url') { opts.urls.push(args[++i]); opts.render = true; }
  else if (a === '--genre') opts.genre = args[++i];
  else if (a === '--no-copy') opts.copy = false;
  else if (a === '--json') opts.json = true;
  else if (a === '--help' || a === '-h') { usage(); process.exit(0); }
  else if (a.startsWith('--')) { console.error(`lint: unknown flag ${a}`); usage(); process.exit(2); }
  else opts.paths.push(a);
}
function usage() {
  console.error('usage: node lint.mjs <file-or-dir ...> [--mode mkt|app] [--scope component] [--stage hero] [--render] [--url <http url>] [--genre editorial|modern-minimal|atmospheric|playful] [--no-copy] [--json]');
}
if (!opts.paths.length && !opts.urls.length) { usage(); process.exit(2); }
if (opts.scope && opts.scope !== 'component') { console.error('lint: --scope takes component (use --mode app for app screens)'); process.exit(2); }
if (opts.genre && !GENRES.includes(opts.genre)) { console.error(`lint: --genre must be one of ${GENRES.join(', ')}`); process.exit(2); }

// The design record decides the mode when the flag doesn't.
const STAMP = resolve('.design/stamp.css');
const stampText = existsSync(STAMP) ? readFileSync(STAMP, 'utf8') : '';
if (!opts.mode) opts.mode = /shape:\s*app screen/i.test(stampText) ? 'app' : 'mkt';
if (!['mkt', 'app'].includes(opts.mode)) { console.error('lint: --mode must be mkt or app'); process.exit(2); }

// ---------- rule tables (single source: the reference files)
function parseRules() {
  const rules = new Map();
  for (const f of ['base-rules.md', 'marketing.md']) {
    const p = join(REFS, f);
    if (!existsSync(p)) continue;
    for (const line of readFileSync(p, 'utf8').split('\n')) {
      // base-rules rows: | ID | Tier | Check | Mode | Rule | Fix |   marketing rows: | ID | Tier | Check | Rule | Fix |
      const m = /^\|\s*★?([A-Z]{3}-\d+)\s*\|\s*(Floor H|Floor T|Reflex|Finish)\s*\|\s*([^|]+)\|\s*([^|]+)\|/.exec(line);
      if (!m) continue;
      const mode = f === 'marketing.md' ? 'Mkt' : m[4].trim();
      rules.set(m[1], { id: m[1], tier: m[2], mode: ['both', 'Mkt', 'App'].includes(mode) ? mode : 'both' });
    }
  }
  return rules;
}
function parseGateMap() {
  const map = new Map();
  const p = join(REFS, 'gate-map.md');
  if (!existsSync(p)) return map;
  for (const line of readFileSync(p, 'utf8').split('\n')) {
    const m = /^\|\s*(\d{1,2}(?:i{1,3}|[a-z])?|F\d+)\s*\|\s*([A-Z]{3}-\d+|DROP)\s*\|/.exec(line);
    if (m) map.set(m[1], m[2]);
  }
  return map;
}
const RULES = parseRules();
const GATES = parseGateMap();
const gateKey = (g) => {
  const s = String(g).trim();
  if (GATES.has(s)) return s;
  const m = /^(\d{1,2})/.exec(s);
  return m && GATES.has(m[1]) ? m[1] : s;
};

// ---------- run sloplint
function runSloplint() {
  const a = [join(HERE, 'sloplint.mjs'), ...opts.paths, '--json'];
  if (opts.mode === 'app') a.push('--scope', 'app');
  else if (opts.scope) a.push('--scope', opts.scope);
  if (opts.stage) a.push('--stage', opts.stage);
  if (opts.render && !opts.urls.length) a.push('--render');
  for (const u of opts.urls) a.push('--url', u);
  const genre = opts.genre || (/genre:\s*([a-z-]+)/i.exec(stampText) || [])[1];
  if (genre && GENRES.includes(genre)) a.push('--genre', genre);
  if (stampText) a.push('--stamp', STAMP);
  const r = spawnSync(process.execPath, a, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  let out;
  try { out = JSON.parse(r.stdout); } catch {
    return { crashed: `sloplint did not return JSON (exit ${r.status}): ${(r.stderr || r.stdout || '').trim().split('\n').slice(-3).join(' | ')}`, findings: [] };
  }
  return { findings: out.findings || [], render: out.summary?.render, stderr: r.stderr };
}

// ---------- run copy-lint (Marketing mode; App copy is judged, not linted)
function runCopyLint() {
  const script = join(HERE, 'copy-lint.mjs');
  if (!opts.copy || opts.mode !== 'mkt' || opts.scope === 'component' || !existsSync(script)) return { findings: [], skipped: true };
  const r = spawnSync(process.execPath, [script, ...opts.paths, '--json'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  let out;
  try { out = JSON.parse(r.stdout); } catch {
    return { crashed: `copy-lint did not return JSON (exit ${r.status}): ${(r.stderr || '').trim().split('\n').slice(-2).join(' | ')}`, findings: [] };
  }
  const list = Array.isArray(out) ? out : (out.findings || []);
  return { findings: list };
}

// ---------- translate
const ORDER = { FAIL: 0, REFLEX: 1, WARN: 2, FINISH: 3, WAIVED: 4, ANSWERED: 5, DISMISSED: 6, NOTE: 7 };
function translateSlop(f) {
  const key = gateKey(f.gate);
  const id = GATES.get(key);
  if (id === 'DROP') return null;
  const rule = id && RULES.get(id);
  const isFinishGate = /^F\d+$/i.test(String(f.gate));
  let grade = f.grade;
  if (rule && !isFinishGate && (grade === 'FAIL' || grade === 'REFLEX')) {
    grade = rule.tier.startsWith('Floor') ? 'FAIL' : rule.tier === 'Reflex' ? 'REFLEX' : 'FINISH';
  }
  if (isFinishGate && (grade === 'FAIL' || grade === 'REFLEX') && key !== 'F9') grade = 'FINISH';
  return {
    id: id || `H-${f.gate}`, source: `sloplint ${f.gate}`, grade, tier: rule?.tier || f.tier,
    mode: rule?.mode || 'both', file: f.file, line: f.line, evidence: f.evidence, fix: f.fix,
  };
}
function translateCopy(f) {
  // copy-lint ids are its own; they all belong to the CPY family.
  const id = RULES.has(f.id) ? f.id : 'CPY-1';
  return {
    id, source: `copy-lint ${f.id}`, grade: f.grade === 'FAIL' ? 'FAIL' : 'WARN',
    tier: RULES.get(id)?.tier, mode: 'Mkt', file: f.file, line: f.line, evidence: f.evidence || f.message, fix: f.fix,
  };
}

// En dashes in numeric ranges are allowed (CPY-2); sloplint's copy gate flags every dash.
const rangeDash = (f) => f.id === 'CPY-1' && /–/.test(f.evidence || '') && /(\d\s*–\s*\d|\p{L}–\p{L})/u.test(f.evidence || '') && !/—/.test(f.evidence || '');

// ---------- waivers
function loadWaivers() {
  const p = resolve('.design/waivers.json');
  if (!existsSync(p)) return { list: [], problems: [] };
  let list;
  try { list = JSON.parse(readFileSync(p, 'utf8')); } catch (e) { return { list: [], problems: [`.design/waivers.json is not valid JSON (${e.message}); no waivers applied`] }; }
  if (!Array.isArray(list)) return { list: [], problems: ['.design/waivers.json must be an array; no waivers applied'] };
  const problems = [];
  const seen = new Map();
  const ok = [];
  for (const w of list) {
    const rule = RULES.get(w.rule);
    const tag = `${w.rule} at ${w.where}`;
    if (!rule) { problems.push(`waiver ${tag}: unknown rule`); continue; }
    if (!w.where || String(w.where).length < 3) { problems.push(`waiver ${tag}: "where" must name the place (3+ characters)`); continue; }
    if (rule.tier === 'Floor H') { problems.push(`waiver ${tag}: ${w.rule} is a Hard Floor rule and cannot be waived`); continue; }
    if (rule.tier === 'Floor T' && !(w.by === 'user' && String(w.user_words || '').length >= 8)) {
      problems.push(`waiver ${tag}: a Taste Floor rule is waived only by the user ("by": "user" and their words in "user_words")`); continue;
    }
    const reason = String(w.reason || '');
    if (rule.tier === 'Reflex' && reason.length < 24) { problems.push(`waiver ${tag}: the reason must be specific to this page (24+ characters)`); continue; }
    if (reason && seen.has(reason)) { problems.push(`waiver ${tag}: reason copied from the waiver for ${seen.get(reason)}`); continue; }
    if (reason) seen.set(reason, w.rule);
    ok.push(w);
  }
  return { list: ok, problems };
}
function applyWaivers(findings, waivers) {
  for (const f of findings) {
    if (f.grade !== 'FAIL' && f.grade !== 'REFLEX' && f.grade !== 'WARN') continue;
    const hay = `${f.file || ''}:${f.line || ''} ${f.evidence || ''}`;
    const w = waivers.find((x) => x.rule === f.id && hay.includes(x.where));
    if (w) { f.grade = 'WAIVED'; f.waiver = w.reason || w.user_words; }
  }
}

// ---------- main
const slop = runSloplint();
const copy = runCopyLint();
let findings = [
  ...slop.findings.map(translateSlop).filter(Boolean),
  ...copy.findings.map(translateCopy),
].filter((f) => !rangeDash(f));
{ const seen = new Set(); findings = findings.filter((f) => { if (f.line == null) return true; const k = `${f.id}|${resolve(String(f.file || ''))}|${f.line}`; if (seen.has(k)) return false; seen.add(k); return true; }); }
// Mode filter: a Mkt-only rule never reports on an App screen, and the reverse.
findings = findings.filter((f) => !(opts.mode === 'app' && f.mode === 'Mkt') && !(opts.mode === 'mkt' && f.mode === 'App'));
const waivers = loadWaivers();
applyWaivers(findings, waivers.list);
findings.sort((a, b) => (ORDER[a.grade] ?? 9) - (ORDER[b.grade] ?? 9) || String(a.id).localeCompare(String(b.id)));

const count = (g) => findings.filter((f) => f.grade === g).length;
const summary = {
  mode: opts.mode, fails: count('FAIL'), reflex: count('REFLEX'), warns: count('WARN'), finish: count('FINISH'),
  waived: count('WAIVED'), answered: count('ANSWERED'), dismissed: count('DISMISSED'),
  render: slop.render || (opts.render ? 'unknown' : 'off'),
  copy: copy.skipped ? 'skipped' : copy.crashed ? 'crashed' : 'ran',
  stamp: stampText ? relative(process.cwd(), STAMP) : 'none',
};
const problems = [...waivers.problems, slop.crashed, copy.crashed].filter(Boolean);

if (opts.json) {
  console.log(JSON.stringify({ summary, problems, findings }, null, 2));
} else {
  const rel = (p) => (p && !/^https?:/.test(p) ? relative(process.cwd(), p) || p : p || '');
  for (const g of ['FAIL', 'REFLEX', 'WARN', 'FINISH', 'WAIVED']) {
    const list = findings.filter((f) => f.grade === g);
    if (!list.length) continue;
    console.log(`\n${g} (${list.length})`);
    for (const f of list) {
      console.log(`  ${f.id.padEnd(7)} ${rel(f.file)}${f.line ? ':' + f.line : ''}  ${f.evidence || ''}`);
      if (f.fix && g !== 'WAIVED') console.log(`          fix: ${f.fix}`);
      if (f.waiver) console.log(`          waived: ${f.waiver}`);
    }
  }
  for (const p of problems) console.log(`\nPROBLEM ${p}`);
  if (summary.render === 'off' && !opts.render) console.log('\nrender tier: off (pass --render, or --url for a dev server, before calling a page done)');
  else if (slop.render && slop.render !== 'ran' && slop.render !== 'on') console.log(`\nrender tier: ${slop.render}`);
  console.log(`\nui-craft lint · ${opts.mode} · Floor ${summary.fails} FAIL · Reflex ${summary.reflex} open · ${summary.warns} WARN · ${summary.finish} Finish · ${summary.waived} waived · copy ${summary.copy} · stamp ${summary.stamp}`);
}
process.exit(slop.crashed ? 2 : (summary.fails || summary.reflex) ? 1 : 0);
