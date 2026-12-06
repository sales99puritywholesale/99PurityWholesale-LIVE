// P10c APPLY HARNESS (remove every catalog item that is not on the price sheet). Same safety model as apply-p10.mjs: ONE READ COMMITTED transaction on the DEVELOPMENT project (ref semtmllmwhxznxechfsk),
// pinned CA + strict TLS, exact-text statement allow-list, history row, read-only verification, ROLLBACK (rehearsal) or, only with the exact confirmation string, ONE commit (no retry).
//   rehearsal  --authorized-rolled-back-execution --harness-sha <sha256 of this file> --authorized-read-env-local
//   commit     --authorized-persistent-apply --approval-ref <ref> --commit-confirm p10c-apply:<migration sha 12>:<harness sha 12> --harness-sha ... --authorized-read-env-local
import { readFileSync, appendFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { EXIT, sha, setSecrets, clean, makeReporter, checkTarget, buildClientConfig, assertTls, historyPlan, diff } from './apply-p3.mjs';
import { PINS as CHAIN_PINS, ANON_FIVE } from './apply-chain.mjs';
import { SQL as SQL10, PRIOR_HISTORY as PRIOR10, MIGS as MIGS10, histEq, takeSnapshot } from './apply-p10.mjs';

const ROOT = 'D:/99puritywholesale-platform/99puritywholesale';
const SCRATCH = 'C:/Users/ASUS/AppData/Local/Temp/claude/5be02bab2b43fae5/cbe1b851-01c2-43b3-85ae-39723a514ceb/scratchpad';
const norm = (s) => s.replace(/\s+/g, ' ').trim();
const MIG = { n: 'p10c', version: '20261201000300', name: 'p10c_remove_old_catalog', file: 'supabase/review/p10c/20261201000300_p10c_remove_old_catalog.sql' };
const PRIOR = [...PRIOR10, ...MIGS10.map((m) => [m.version, m.name])];
const EXPECT_HISTORY = [...PRIOR, [MIG.version, MIG.name]].map(([v, n]) => `${v}:${n}`);
const ALLOWED_CHANGES = ['public.products', 'public.product_variants', 'public.organization_products', 'public.markup_rules', 'public.cart_items'];

const SQL = { ...SQL10 };
Object.assign(SQL, {
  advisory: "select pg_advisory_xact_lock(hashtextextended('p10c-apply', 0))",
  catCounts: "select (select count(*) from public.product_variants)::int as variants, (select count(*) from public.product_variants where status = 'active')::int as active_variants, (select count(*) from public.product_variants where status = 'archived')::int as archived_variants, (select count(*) from public.products)::int as products, (select count(*) from public.products where status = 'active')::int as active_products, (select count(*) from public.products where status = 'archived')::int as archived_products",
  archivedList: "select coalesce(string_agg(sku, ', ' order by sku), '') as skus from public.product_variants where status = 'archived'",
  sheetPriced: "select count(*)::int as n from public.product_variants where status = 'active' and base_price_cents is not null and min_price_cents = base_price_cents",
});
const ALLOWED = new Map(Object.entries(SQL).map(([id, text]) => [norm(text), id]));
if (ALLOWED.size !== Object.keys(SQL).length) throw new Error('duplicate SQL text in the allow-list');
const makeSender = (text, log = []) => (c, t, params) => { let id = t === text ? 'FILE:p10c' : ALLOWED.get(norm(t)); if (!id) throw new Error('STATEMENT NOT ALLOW-LISTED (refused before sending)'); log.push(id); return c.query(t, params); };
const expectedConfirm = (migSha, harnessSha) => `p10c-apply:${migSha.slice(0, 12)}:${harnessSha.slice(0, 12)}`;
const num = (x) => Number(x ?? 0);

async function verify(c, send, before, rep, phase) {
  const now = await takeSnapshot(c, send); const d = (k) => diff(before[k], now[k]);
  for (const k of ['functions', 'relations', 'columns', 'constraints', 'policies', 'triggers']) { const x = d(k); rep(`${phase}: ${k} unchanged`, x.added.length + x.removed.length + x.changed.length === 0, `${x.added} ${x.removed} ${x.changed}`); }
  rep(`${phase}: default privileges, schema ACLs and the schema list unchanged`, JSON.stringify(before.defaultAcl) === JSON.stringify(now.defaultAcl) && JSON.stringify(before.schemaAcl) === JSON.stringify(now.schemaAcl) && JSON.stringify(before.schemas) === JSON.stringify(now.schemas));
  rep(`${phase}: migration history = the thirteen applied versions plus exactly the new entry`, JSON.stringify(now.history) === JSON.stringify(EXPECT_HISTORY), now.history.slice(-3).join(','));
  for (const k of Object.keys(before.rowDigests)) rep(`${phase}: unrelated data unchanged: ${k}`, JSON.stringify(before.rowDigests[k]) === JSON.stringify(now.rowDigests[k]));
  for (const k of Object.keys(before.auth)) rep(`${phase}: auth.${k} untouched`, JSON.stringify(before.auth[k]) === JSON.stringify(now.auth[k]));
  const rc = d('rowCounts'); rep(`${phase}: only catalog tables changed row count (${rc.changed.map((k) => `${k.replace('public.', '')} ${before.rowCounts[k]}->${now.rowCounts[k]}`).join(', ')})`, rc.added.length === 0 && rc.removed.length === 0 && rc.changed.every((k) => ALLOWED_CHANGES.includes(k)));
  rep(`${phase}: no order, invoice, inventory or customer row was deleted`, ['public.orders', 'public.order_items', 'public.order_events'].every((k) => num(before.rowCounts[k]) === num(now.rowCounts[k])) && num(now.rowCounts['public.orders']) >= 0);
  const anon = (await send(c, SQL.anonFns)).rows[0].names; rep(`${phase}: anon-executable public functions are exactly the five key-authenticated RPCs`, JSON.stringify(anon) === JSON.stringify([...ANON_FIVE].sort()), anon.join(','));
  const cc = (await send(c, SQL.catCounts)).rows[0];
  rep(`${phase}: exactly the 93 sheet variants are active and priced (floor = price)`, cc.active_variants === 93 && (await send(c, SQL.sheetPriced)).rows[0].n === 93, JSON.stringify(cc));
  rep(`${phase}: every organization still has every priced product assigned`, (await send(c, SQL.unassigned)).rows[0].n === 0);
  rep(`${phase}: catalog now (for review)`, true, JSON.stringify(cc));
  rep(`${phase}: archived instead of deleted because history points at them (for review)`, true, (await send(c, SQL.archivedList)).rows[0].skus || 'none');
  return now;
}

export async function runApply(o) {
  const { rep, note } = o.reporter; const send = makeSender(o.mig.text);
  const out = { outcome: null, exitCode: EXIT.FAILED_ROLLED_BACK, committed: false, persisted: null };
  if (o.mode === 'commit' && (!o.confirm || o.confirm !== o.expectedConfirm)) { rep('commit mode needs the exact --commit-confirm string', false); out.exitCode = EXIT.REFUSED_PRECHECK; out.outcome = 'refused_commit_confirmation'; return out; }
  let before = null; let tx = null; let txOpen = false; let commitSent = false; let plan = null; let gatesOk = false;
  const gates = async (c, label) => {
    const cols = (await send(c, SQL.histCols)).rows; const p0 = historyPlan(cols, []);
    const rows = (await send(c, p0.hasStatements ? SQL.histRowsStmt : SQL.histRowsNoStmt)).rows; plan = historyPlan(cols, rows);
    rep(`${label}: history table shape is fillable (${plan.variant ?? 'n/a'})`, plan.ok, plan.reason ?? ''); if (!plan.ok) return 'refused_history_schema';
    const eq = histEq(rows, PRIOR); rep(`${label}: migration history is exactly the thirteen applied versions (p10c not applied yet)`, eq, rows.slice(-3).map((r) => `${r.version}:${r.name}`).join(','));
    return eq ? null : 'refused_history_mismatch';
  };
  try {
    let c0; try { c0 = await o.connect(); } catch (e) { rep('connection with strict TLS and the pinned CA', false, `error code ${e?.code ?? 'ERR'}`); out.exitCode = EXIT.REFUSED_CONNECT; out.outcome = 'refused_connect'; return out; }
    try { const r = await gates(c0, 'PRE-STATE'); if (r) { out.outcome = r; out.exitCode = EXIT.REFUSED_STATE; return out; } before = await takeSnapshot(c0, send); gatesOk = true; rep('catalog BEFORE (for review)', true, JSON.stringify((await send(c0, SQL.catCounts)).rows[0])); }
    finally { await c0.end().catch(() => {}); }
    tx = await o.connect(); await send(tx, SQL.begin); txOpen = true; await send(tx, SQL.tl_idle); await send(tx, SQL.tl_stmt); await send(tx, SQL.tl_lock); await send(tx, SQL.advisory);
    const r = await gates(tx, 'IN-TX RE-CHECK');
    if (r) { await send(tx, SQL.rollback); txOpen = false; out.outcome = r; out.exitCode = EXIT.REFUSED_STATE; }
    else {
      try { await send(tx, o.mig.text); } catch (e) { rep('p10c: MIGRATION executed in PostgreSQL', false, `${clean(e?.code ?? 'ERR')} ${clean(e?.message ?? '').slice(0, 400)}${e?.where ? ` | where: ${clean(e.where).split('\n')[0].slice(0, 200)}` : ''}`); throw e; }
      rep('p10c: MIGRATION executed (its own self-check passed)', true, o.mig.sha.slice(0, 12));
      if (plan.variant === 'histInsert3') await send(tx, SQL.histInsert3, [MIG.version, MIG.name, [o.mig.text]]); else await send(tx, SQL.histInsert2, [MIG.version, MIG.name]);
      const f0 = o.reporter.failed(); await verify(tx, send, before, rep, 'in-tx'); const verified = o.reporter.failed() === f0;
      if (!verified) { await send(tx, SQL.rollback); txOpen = false; rep('verification failed: ROLLBACK issued, nothing committed', null); out.outcome = 'rolled_back_verification_failed'; }
      else if (o.mode === 'rehearse') { await send(tx, SQL.rollback); txOpen = false; rep('REHEARSAL finished; ROLLBACK issued (nothing committed)', null); out.outcome = 'rehearsal_rolled_back'; out.exitCode = EXIT.OK; }
      else { note('COMMIT sent'); commitSent = true; try { await send(tx, SQL.commit); out.committed = true; txOpen = false; } catch (e) { txOpen = false; out.commitError = e?.code ?? 'ERR'; } }   // THE ONLY COMMIT SITE
    }
  } catch (e) {
    note(`ERROR during the transaction: ${clean(e?.code ?? 'ERR')} ${clean(e?.message ?? '').slice(0, 300)}`);
    if (txOpen && !commitSent && tx) { try { await send(tx, SQL.rollback); note('ROLLBACK issued (after error)'); } catch { /* server aborts it */ } txOpen = false; }
    out.outcome = out.outcome ?? 'rolled_back_error'; out.exitCode = commitSent ? EXIT.COMMIT_AMBIGUOUS : EXIT.FAILED_ROLLED_BACK;
  } finally { if (tx) await tx.end().catch(() => {}); }
  if (!gatesOk || !before) return out;
  let c1 = null;
  try {
    c1 = await o.connect(); out.persisted = (await send(c1, SQL.sHistory)).rows.some((r) => String(r.version) === MIG.version);
    if (out.committed || (commitSent && out.persisted)) {
      const f0 = o.reporter.failed(); await verify(c1, send, before, rep, 'post-commit'); const ok = o.reporter.failed() === f0;
      out.outcome = out.committed ? (ok ? 'committed_verified' : 'committed_verification_failed') : 'commit_error_but_persisted'; out.exitCode = ok && out.committed ? EXIT.OK : EXIT.COMMITTED_BUT_UNVERIFIED;
    } else {
      const after = await takeSnapshot(c1, send); const f0 = o.reporter.failed();
      for (const k of Object.keys(before)) { if (k === 'advisoryLocks' || k === 'sequences') continue; const isMap = before[k] && typeof before[k] === 'object' && !Array.isArray(before[k]); const dd = isMap ? diff(before[k], after[k]) : null; rep(`AFTER (fresh connection): ${k} identical to BEFORE`, isMap ? dd.added.length + dd.removed.length + dd.changed.length === 0 : JSON.stringify(before[k]) === JSON.stringify(after[k])); }
      const clean0 = !out.persisted; rep('AFTER (fresh connection): nothing persisted', clean0);
      if (!clean0 || o.reporter.failed() !== f0) { out.outcome = 'rollback_not_verified_clean'; out.exitCode = EXIT.INCONSISTENT; }
    }
  } catch (e) { rep('fresh-connection verification', false, `error code ${e?.code ?? 'ERR'}`); out.exitCode = EXIT.INCONSISTENT; }
  finally { if (c1) await c1.end().catch(() => {}); }
  return out;
}

async function cliMain() {
  const argv = process.argv.slice(2); const flag = (n) => argv.includes(n); const opt = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : undefined; };
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const note = (s) => { console.log(s); try { appendFileSync(`${SCRATCH}/apply-p10c-log.txt`, s + '\n'); } catch { /* best effort */ } };
  const reporter = makeReporter(note); const { rep } = reporter;
  const selfSha = sha(readFileSync(fileURLToPath(import.meta.url)));
  const commit = flag('--authorized-persistent-apply'); const rehearse = flag('--authorized-rolled-back-execution');
  if (commit === rehearse) { console.log('REFUSING: give exactly one of --authorized-rolled-back-execution or --authorized-persistent-apply'); return 2; }
  if (opt('--harness-sha') !== selfSha) { console.log(`REFUSING: --harness-sha must equal the sha256 of this harness file (${selfSha})`); return 2; }
  if (commit && (opt('--approval-ref') ?? '').length < 4) { console.log('REFUSING: commit mode needs --approval-ref'); return 2; }
  let buf = null; try { buf = readFileSync(join(ROOT, MIG.file)); } catch { /* reported below */ }
  rep('p10c: file exists', buf, MIG.file); if (!buf) return 3;
  const text = buf.toString('utf8'); const mig = { text, sha: sha(buf) };
  const lf = !buf.includes(13) && !/\b(commit|rollback|savepoint)\s*;|\bbegin\s*;|supabase_migrations/i.test(text.replace(/--[^\n]*/g, '')); rep('p10c: LF only, no transaction control, does not touch supabase_migrations', lf); if (!lf) return 3;
  rep('this harness file sha256', true, selfSha); rep('p10c sha256', true, mig.sha);
  const exp = expectedConfirm(mig.sha, selfSha); const mode = commit ? 'commit' : 'rehearse';
  if (commit && opt('--commit-confirm') !== exp) { rep('commit mode needs the exact --commit-confirm string', false); note('STOP: commit confirmation missing or wrong; nothing was executed'); return 2; }
  let v = process.env.P2_DATABASE_URL ?? '';
  if (!v && flag('--authorized-read-env-local')) { const line = readFileSync(join(ROOT, '.env.local'), 'utf8').split(/\r?\n/).find((l) => /^\s*(export\s+)?P2_DATABASE_URL\s*=/.test(l)); if (line) { v = line.slice(line.indexOf('=') + 1).trim(); if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1); } }
  if (!v) { console.log('STOP: P2_DATABASE_URL not set and --authorized-read-env-local not given'); return 2; }
  const pem = readFileSync(CHAIN_PINS.caFile, 'utf8'); const tg = checkTarget(v, pem, CHAIN_PINS); setSecrets(tg.secrets ?? [v]);
  for (const x of tg.checks) rep(x.n, x.ok);
  if (!tg.ok) { note('STOP: target or CA check failed; nothing was executed'); return 3; }
  const pg = createRequire(join(ROOT, 'package.json'))('pg');
  const connect = async () => { const k = new pg.Client({ ...buildClientConfig(tg), application_name: 'p10c-apply' }); await k.connect(); try { assertTls(k); } catch (e) { await k.end().catch(() => {}); throw e; } return k; };
  const res = await runApply({ mode, connect, mig, reporter, confirm: opt('--commit-confirm'), expectedConfirm: exp });
  note(`p10c apply (${mode}): ${reporter.results.filter((r) => r.ok === true).length} passed, ${reporter.failed()} FAILED; outcome ${res.outcome}; committed ${res.committed}; exit ${res.exitCode}`);
  try { writeFileSync(`${SCRATCH}/p10c-apply-result-${mode}-${stamp}.json`, JSON.stringify({ mode, harnessSha: selfSha, migSha: mig.sha, approvalRef: opt('--approval-ref') ?? null, outcome: res.outcome, committed: res.committed, persisted: res.persisted, exitCode: res.exitCode, results: reporter.results }, null, 1), { flag: 'wx' }); } catch { /* best effort */ }
  return res.exitCode;
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) process.exitCode = await cliMain();
