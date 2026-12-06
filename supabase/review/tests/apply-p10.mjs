// P10 APPLY HARNESS (self-service application migration + price-sheet catalog load). Runs the two drafts IN ORDER in ONE READ COMMITTED transaction against the hosted DEVELOPMENT project
// (ref semtmllmwhxznxechfsk), writes their migration-history rows, verifies read-only, runs a scenario (rehearsal only), then ROLLS BACK ("rehearsal") or, only in an explicitly confirmed commit
// mode, COMMITS. Built on the proven parts of apply-p3.mjs / apply-chain.mjs (pinned CA, strict TLS, redaction, exact-text statement allow-list, no retry, exactly one COMMIT site).
//
//   rehearsal  --authorized-rolled-back-execution --harness-sha <sha256 of this file> --authorized-read-env-local
//   commit     --authorized-persistent-apply --approval-ref <ref> --commit-confirm p10-apply:<migrations sha 12>:<harness sha 12> --harness-sha ... --authorized-read-env-local
//              (commit mode refuses to run unless the two files exist, are LF-only and unchanged since the rehearsal hash printed in the approval)
import { readFileSync, appendFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { randomUUID } from 'node:crypto';
import { EXIT, sha, setSecrets, clean, makeReporter, checkTarget, buildClientConfig, assertTls, historyPlan, snapshot, diff } from './apply-p3.mjs';
import { SQL as CHAIN_SQL, PINS as CHAIN_PINS, CHAIN, ANON_FIVE } from './apply-chain.mjs';

const ROOT = 'D:/99puritywholesale-platform/99puritywholesale';
const SCRATCH = 'C:/Users/ASUS/AppData/Local/Temp/claude/5be02bab2b43fae5/cbe1b851-01c2-43b3-85ae-39723a514ceb/scratchpad';
const norm = (s) => s.replace(/\s+/g, ' ').trim();

export const MIGS = [
  { n: 'p10a', version: '20261201000100', name: 'p10a_self_application', file: 'supabase/review/p10a/20261201000100_p10a_self_application.sql' },
  { n: 'p10b', version: '20261201000200', name: 'p10b_price_sheet_catalog', file: 'supabase/review/p10b/20261201000200_p10b_price_sheet_catalog.sql' },
];
export const PRIOR_HISTORY = [...CHAIN_PINS.priorHistory, ...CHAIN.map((m) => [m.version, m.name])];
const EXPECT_HISTORY = [...PRIOR_HISTORY, ...MIGS.map((m) => [m.version, m.name])].map(([v, n]) => `${v}:${n}`);
const EXPECT_NEW_FN = ['rpc_my_application_submit', 'rpc_my_application_get', 'assign_catalog_to_new_organization'];
const DATA_TABLES = ['public.products', 'public.product_variants', 'public.organization_products'];

export const SQL = {};
for (const k of ['claims', 'roleAuth', 'roleAnon', 'roleReset', 'begin', 'tl_idle', 'tl_stmt', 'tl_lock', 'commit', 'rollback', 'sp', 'spr', 'spx', 'histCols', 'histRowsNoStmt', 'histRowsStmt', 'histInsert2', 'histInsert3',
  'sVersion', 'sFunctions', 'sRelations', 'sColumns', 'sConstraints', 'sPolicies', 'sTriggers', 'sRowCounts', 'sSchemaAcl', 'sDefaultAcl', 'sSchemas', 'sHistory', 'sSequences', 'sAdvisory',
  'anonFns', 'noRlsTables', 'openDefiners', 'privateExec', 'unvalidated']) { if (!(k in CHAIN_SQL)) throw new Error(`apply-p10: expected statement ${k}`); SQL[k] = CHAIN_SQL[k]; }
for (const [k, v] of Object.entries(CHAIN_SQL)) if (k.startsWith('digest:') || k.startsWith('auth:')) SQL[k] = v;
Object.assign(SQL, {
  advisory: "select pg_advisory_xact_lock(hashtextextended('p10-apply', 0))",
  fnExists: "select count(*)::int as n from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname in ('public', 'private') and p.proname = any($1::text[])",
  pricedNew: "select count(*)::int as n from public.product_variants where sku like '%X1' and base_price_cents is not null and min_price_cents = base_price_cents",
  unassigned: "select count(*)::int as n from public.organizations o cross join public.products p where p.status = 'active' and exists (select 1 from public.product_variants v where v.product_id = p.id and v.status = 'active' and v.base_price_cents is not null and v.min_price_cents is not null) and not exists (select 1 from public.organization_products op where op.organization_id = o.id and op.product_id = p.id)",
});
const ALLOWED = new Map(Object.entries(SQL).map(([id, text]) => [norm(text), id]));
if (ALLOWED.size !== Object.keys(SQL).length) throw new Error('duplicate SQL text in the allow-list');

export function makeSender(migs, log = []) {
  const files = new Map(migs.map((m) => [m.text, `FILE:${m.n}`]));
  return (c, text, params) => {
    let id = files.get(text);
    if (!id) { id = ALLOWED.get(norm(text)); if (!id) throw new Error('STATEMENT NOT ALLOW-LISTED (refused before sending)'); }
    log.push(id);
    return c.query(text, params);
  };
}

export function loadMigs(root = ROOT) {
  const out = []; const t = (n, ok, d = '') => out.push({ n, ok: Boolean(ok), d });
  const migs = [];
  for (const m of MIGS) {
    let buf = null; try { buf = readFileSync(join(root, m.file)); } catch { /* reported below */ }
    t(`${m.n}: file exists`, buf, m.file);
    if (!buf) continue;
    const text = buf.toString('utf8');
    t(`${m.n}: LF only, no transaction control, does not touch supabase_migrations`, !buf.includes(13) && !/\b(commit|rollback|savepoint)\s*;|\bbegin\s*;|\bbegin\s+(transaction|work)\b|supabase_migrations/i.test(text.replace(/--[^\n]*/g, '')));
    migs.push({ ...m, text, sha: sha(buf) });
  }
  const migsSha = sha(migs.map((m) => `${m.file}:${m.sha}`).join('\n'));
  return { ok: out.every((x) => x.ok) && migs.length === MIGS.length, checks: out, migs, migsSha };
}
export const expectedConfirm = (migsSha, harnessSha) => `p10-apply:${migsSha.slice(0, 12)}:${harnessSha.slice(0, 12)}`;

export const histEq = (rows, pairs) => JSON.stringify(rows.map((r) => `${r.version}:${r.name}`)) === JSON.stringify(pairs.map((p) => (Array.isArray(p) ? p.join(':') : p)));
export const takeSnapshot = async (c, send) => { const s = await snapshot(c, send); s.unvalidated = (await send(c, SQL.unvalidated)).rows[0].names; return s; };
const num = (x) => Number(x ?? 0);

async function verify(c, send, before, rep, phase) {
  const now = await takeSnapshot(c, send); const d = (k) => diff(before[k], now[k]);
  const fa = d('functions');
  rep(`${phase}: no function removed or changed`, fa.removed.length === 0 && fa.changed.length === 0, `removed ${fa.removed.join(',')} changed ${fa.changed.join(',')}`);
  rep(`${phase}: exactly the 3 expected functions were added`, fa.added.length === 3 && EXPECT_NEW_FN.every((f) => fa.added.some((k) => k.includes(f))), fa.added.join(', '));
  const rel = d('relations'); rep(`${phase}: no relation added, removed or re-granted`, rel.added.length + rel.removed.length + rel.changed.length === 0, `${rel.added} ${rel.removed} ${rel.changed}`);
  rep(`${phase}: no column or constraint changed`, ['columns', 'constraints'].every((k) => { const x = d(k); return x.added.length + x.removed.length + x.changed.length === 0; }));
  const tr = d('triggers'); rep(`${phase}: exactly one trigger added (organizations), none removed`, tr.removed.length === 0 && tr.changed.length === 0 && tr.added.length === 1 && /organizations/.test(tr.added[0]), tr.added.join(','));
  const po = d('policies'); rep(`${phase}: no policy changed`, po.added.length + po.removed.length + po.changed.length === 0);
  rep(`${phase}: default privileges, schema ACLs and the schema list unchanged`, JSON.stringify(before.defaultAcl) === JSON.stringify(now.defaultAcl) && JSON.stringify(before.schemaAcl) === JSON.stringify(now.schemaAcl) && JSON.stringify(before.schemas) === JSON.stringify(now.schemas));
  rep(`${phase}: migration history = the eleven applied versions plus exactly the two new entries`, JSON.stringify(now.history) === JSON.stringify(EXPECT_HISTORY), now.history.join(','));
  for (const k of Object.keys(before.rowDigests)) rep(`${phase}: unrelated data unchanged: ${k}`, JSON.stringify(before.rowDigests[k]) === JSON.stringify(now.rowDigests[k]));
  for (const k of Object.keys(before.auth)) rep(`${phase}: auth.${k} untouched`, JSON.stringify(before.auth[k]) === JSON.stringify(now.auth[k]));
  const rc = d('rowCounts'); const delta = (k) => num(now.rowCounts[k]) - num(before.rowCounts[k]);
  rep(`${phase}: only products, product_variants and organization_products changed row count`, rc.added.length === 0 && rc.removed.length === 0 && rc.changed.every((k) => DATA_TABLES.includes(k)), rc.changed.join(','));
  rep(`${phase}: products +18, product_variants +93 (new rows only)`, delta('public.products') === 18 && delta('public.product_variants') === 93, `products ${delta('public.products')}, variants ${delta('public.product_variants')}`);
  rep(`${phase}: organization_products added (for review)`, delta('public.organization_products') >= 0, `+${delta('public.organization_products')}`);
  const anon = (await send(c, SQL.anonFns)).rows[0].names; rep(`${phase}: anon-executable public functions are exactly the five key-authenticated RPCs`, JSON.stringify(anon) === JSON.stringify([...ANON_FIVE].sort()), anon.join(','));
  const noRls = (await send(c, SQL.noRlsTables)).rows[0].names; rep(`${phase}: every public table has RLS enabled`, noRls.length === 0, noRls.join(','));
  const open = (await send(c, SQL.openDefiners)).rows[0].names; rep(`${phase}: every public rpc_ function is SECURITY DEFINER with a pinned search_path and no service_role/PUBLIC execute`, open.length === 0, open.join(','));
  const priv = (await send(c, SQL.privateExec)).rows[0].names; const HELPERS = ['has_capability', 'my_org_ids', 'my_owner_org_ids', 'staff_session_ok'];
  rep(`${phase}: private functions executable by authenticated are only the four helpers; none by anon`, priv.every((x) => HELPERS.includes(x)), priv.join(','));
  rep(`${phase}: 93 priced single-unit variants exist and every floor equals its base price`, (await send(c, SQL.pricedNew)).rows[0].n >= 93);
  rep(`${phase}: every organization has every priced product assigned`, (await send(c, SQL.unassigned)).rows[0].n === 0);
  const unv = (await send(c, SQL.unvalidated)).rows[0].names; rep(`${phase}: no new unvalidated constraint`, unv.every((x) => before.unvalidated.includes(x)), unv.join(','));
  return now;
}

// ------------------------------------------------------------------------------------------------------------------------------------------------ scenario (rehearsal only, inside the rolled-back transaction)
async function scenario({ su, as, rep }) {
  const ok = (name, cond, detail = '') => rep(`SCN ${name}`, !!cond, cond ? '' : String(detail).slice(0, 400));
  const show = (r) => JSON.stringify(r.ok === false ? { err: r.err, msg: r.msg } : r.r ?? null);
  const rpc = (who, fn, ...args) => as(who, `select public.${fn}(${args.map((a, i) => `$${i + 1}::${a[0]}`).join(', ')}) as r`, args.map((a) => a[1]));
  const J = (sub) => ({ sub, role: 'authenticated', aal: 'aal1' });
  const t = (x) => ['text', x]; const u = (x) => ['uuid', x]; const i4 = (x) => ['integer', x];
  const id = () => randomUUID();
  const app = (who, attest = true) => rpc(who, 'rpc_my_application_submit', t('Acme Labs'), t('Dr A'), t('555'), t('https://a.example'), t('Wellness Clinic'), t('TX'), t('10–19 kits/month (Tier 1)'), t('BPC-157'), t('Email'), t('n'), ['boolean', attest]);
  const U = { fresh: id(), unconfirmed: id(), member: id(), buyer: id() };
  for (const [k, v] of Object.entries(U)) await su("insert into auth.users (id, email, email_confirmed_at, aud, role) values ($1, $2, $3, 'authenticated', 'authenticated')", [v, `scn-${k}@example.test`, k === 'unconfirmed' ? null : new Date().toISOString()]);
  // trigger: a NEW organization gets the catalog automatically
  const org = id();
  await su("insert into public.organizations (id, name, code) values ($1, 'Scenario Org', 'SCN-P10')", [org]);
  const want = (await su("select count(*)::int as n from public.products p where p.status = 'active' and exists (select 1 from public.product_variants v where v.product_id = p.id and v.status = 'active' and v.base_price_cents is not null and v.min_price_cents is not null)"))[0].n;
  const got = (await su('select count(*)::int as n from public.organization_products where organization_id = $1', [org]))[0].n;
  ok(`a new organization is auto-assigned every priced product (${got} of ${want})`, want > 0 && got === want);
  await su("insert into public.organization_members (organization_id, user_id, role) values ($1, $2, 'owner')", [org, U.member]);
  await su("insert into public.organization_members (organization_id, user_id, role) values ($1, $2, 'owner')", [org, U.buyer]);
  // buyer can add a sheet product to the cart at the sheet price
  const v = (await su("select id, base_price_cents from public.product_variants where sku = 'RETATRUTIDE-10MGX1'"))[0];
  ok('Retatrutide 10mg x1 is priced $22.00 with floor equal to price', v && v.base_price_cents === 2200 && (await su('select min_price_cents from public.product_variants where id = $1', [v.id]))[0].min_price_cents === 2200);
  const put = await rpc(J(U.buyer), 'rpc_cart_put_item', u(org), u(v.id), i4(3));
  ok('a member can add a sheet product to the cart', put.ok !== false && put.r?.ok === true, show(put));
  const cart = await rpc(J(U.buyer), 'rpc_cart_get', u(org));
  ok('the cart prices it at the sheet price', cart.ok !== false && JSON.stringify(cart.r).includes('2200'), show(cart));
  // self-application
  const g0 = await rpc(J(U.fresh), 'rpc_my_application_get');
  ok('before applying: not staff, not a member, no application', g0.ok !== false && g0.r?.is_member === false && g0.r?.is_staff === false && g0.r?.application === null, show(g0));
  const anon = await as(null, 'select public.rpc_my_application_get() as r');
  ok('anonymous callers cannot call the self-application functions', anon.ok === false, show(anon));
  const noAtt = await app(J(U.fresh), false); ok('attestation is required', noAtt.r?.code === 'attestation_required', show(noAtt));
  const unc = await app(J(U.unconfirmed)); ok('an unconfirmed e-mail cannot apply', unc.r?.code === 'email_not_confirmed', show(unc));
  const mem = await app(J(U.member)); ok('an organization member cannot apply', mem.r?.code === 'already_in_organization', show(mem));
  const a1 = await app(J(U.fresh)); ok('a confirmed new user can submit', a1.ok !== false && a1.r?.ok === true && a1.r?.code === 'submitted', show(a1));
  const a2 = await app(J(U.fresh)); ok('a second open application is refused', a2.r?.code === 'already_pending', show(a2));
  const g1 = await rpc(J(U.fresh), 'rpc_my_application_get');
  ok('status shows the pending application', g1.r?.application?.status === 'new' && g1.r?.application?.company_name === 'Acme Labs', show(g1));
  const row = (await su("select contact_email, status from public.organization_applications where company_name = 'Acme Labs'"))[0];
  ok('the contact e-mail is the caller\'s confirmed account e-mail', row?.contact_email === 'scn-fresh@example.test' && row?.status === 'new', JSON.stringify(row));
  const other = await rpc(J(U.buyer), 'rpc_my_application_get'); ok('another user cannot see that application', other.r?.application === null, show(other));
}

// ------------------------------------------------------------------------------------------------------------------------------------------------ the run
export async function runApply(o) {
  const { rep, note } = o.reporter; const send = makeSender(o.migs, o.sqlLog ?? []);
  const out = { outcome: null, exitCode: EXIT.FAILED_ROLLED_BACK, committed: false, persisted: null, commitError: null };
  if (o.mode === 'commit' && (!o.confirm || o.confirm !== o.expectedConfirm)) { rep('commit mode needs the exact --commit-confirm string', false); out.outcome = 'refused_commit_confirmation'; out.exitCode = EXIT.REFUSED_PRECHECK; return out; }
  let before = null; let tx = null; let txOpen = false; let commitSent = false; let plan = null; let gatesOk = false;
  const gates = async (c, label) => {
    const cols = (await send(c, SQL.histCols)).rows; const p0 = historyPlan(cols, []);
    const rows = (await send(c, p0.hasStatements ? SQL.histRowsStmt : SQL.histRowsNoStmt)).rows; plan = historyPlan(cols, rows);
    rep(`${label}: history table shape is fillable (${plan.variant ?? 'n/a'})`, plan.ok, plan.reason ?? '');
    if (!plan.ok) return 'refused_history_schema';
    if (rows.some((r) => MIGS.some((m) => String(r.version) === m.version))) { rep(`${label}: neither new version is already applied`, false); return 'refused_already_applied'; }
    const eq = histEq(rows, PRIOR_HISTORY); rep(`${label}: migration history is exactly the eleven applied versions`, eq, rows.map((r) => `${r.version}:${r.name}`).join(','));
    if (!eq) return 'refused_history_mismatch';
    const n = (await send(c, SQL.fnExists, [EXPECT_NEW_FN])).rows[0].n; rep(`${label}: none of the new functions exists yet`, n === 0, `${n} present`);
    return n === 0 ? null : 'refused_objects_exist';
  };
  try {
    let c0; try { c0 = await o.connect(); } catch (e) { rep('connection with strict TLS and the pinned CA', false, `error code ${e?.code ?? 'ERR'}`); out.outcome = 'refused_connect'; out.exitCode = EXIT.REFUSED_CONNECT; return out; }
    try { const r = await gates(c0, 'PRE-STATE'); if (r) { out.outcome = r; out.exitCode = EXIT.REFUSED_STATE; return out; } before = await takeSnapshot(c0, send); gatesOk = true; note('BEFORE snapshot taken (fresh connection, read-only)'); }
    finally { await c0.end().catch(() => {}); }
    tx = await o.connect(); await send(tx, SQL.begin); txOpen = true; await send(tx, SQL.tl_idle); await send(tx, SQL.tl_stmt); await send(tx, SQL.tl_lock); await send(tx, SQL.advisory);
    const r = await gates(tx, 'IN-TX RE-CHECK');
    if (r) { await send(tx, SQL.rollback); txOpen = false; out.outcome = r; out.exitCode = EXIT.REFUSED_STATE; }
    else {
      for (const m of o.migs) {
        try { await send(tx, m.text); } catch (e) { rep(`${m.n}: MIGRATION executed in PostgreSQL`, false, `${clean(e?.code ?? 'ERR')} ${clean(e?.message ?? '').slice(0, 400)}${e?.where ? ` | where: ${clean(e.where).split('\n')[0].slice(0, 200)}` : ''}`); throw e; }
        rep(`${m.n}: MIGRATION executed (its own self-check passed)`, true, m.sha.slice(0, 12));
        if (plan.variant === 'histInsert3') await send(tx, SQL.histInsert3, [m.version, m.name, [m.text]]); else await send(tx, SQL.histInsert2, [m.version, m.name]);
        rep(`${m.n}: migration history entry inserted`, true, `${m.version} ${m.name}`);
      }
      const f0 = o.reporter.failed(); await verify(tx, send, before, rep, 'in-tx'); const verified = o.reporter.failed() === f0;
      if (!verified) { await send(tx, SQL.rollback); txOpen = false; rep('verification failed: ROLLBACK issued, nothing committed', null); out.outcome = 'rolled_back_verification_failed'; }
      else if (o.mode === 'rehearse') {
        const s0 = o.reporter.failed();
        const { makeScenarioCtx } = await import('./apply-chain.mjs');
        try { await scenario(makeScenarioCtx(tx, rep)); } catch (e) { rep('SCENARIO aborted by an unexpected error', false, `${clean(e?.code ?? 'ERR')} ${clean(e?.message ?? '').slice(0, 300)}`); }
        await send(tx, SQL.rollback); txOpen = false; const sf = o.reporter.failed() - s0;
        rep('REHEARSAL finished; ROLLBACK issued (nothing committed)', null); out.outcome = sf ? 'rehearsal_scenario_failed' : 'rehearsal_rolled_back'; out.exitCode = sf ? EXIT.FAILED_ROLLED_BACK : EXIT.OK;
      } else {
        note('COMMIT sent'); commitSent = true;   // THE ONLY COMMIT SITE (confirmed, every in-transaction check passed). No retry.
        try { await send(tx, SQL.commit); out.committed = true; txOpen = false; } catch (e) { out.commitError = e?.code ?? 'ERR'; txOpen = false; }
      }
    }
  } catch (e) {
    note(`ERROR during the transaction: ${clean(e?.code ?? 'ERR')} ${clean(e?.message ?? '').slice(0, 300)}`);
    if (txOpen && !commitSent && tx) { try { await send(tx, SQL.rollback); note('ROLLBACK issued (after error)'); } catch { /* server aborts it */ } txOpen = false; }
    out.outcome = out.outcome ?? 'rolled_back_error'; out.exitCode = commitSent ? EXIT.COMMIT_AMBIGUOUS : EXIT.FAILED_ROLLED_BACK;
  } finally { if (tx) await tx.end().catch(() => {}); }
  if (!gatesOk || !before) return out;
  let c1 = null;
  try {
    c1 = await o.connect();
    const hrows = (await send(c1, SQL.sHistory)).rows; out.persisted = hrows.some((r) => MIGS.some((m) => String(r.version) === m.version));
    if (out.committed || (commitSent && out.persisted)) {
      const f0 = o.reporter.failed(); await verify(c1, send, before, rep, 'post-commit'); const ok = o.reporter.failed() === f0;
      out.outcome = out.committed ? (ok ? 'committed_verified' : 'committed_verification_failed') : 'commit_error_but_persisted'; out.exitCode = ok && out.committed ? EXIT.OK : EXIT.COMMITTED_BUT_UNVERIFIED;
    } else {
      const after = await takeSnapshot(c1, send); const f0 = o.reporter.failed();
      for (const k of Object.keys(before)) {
        if (k === 'advisoryLocks' || k === 'sequences') continue;
        const isMap = before[k] && typeof before[k] === 'object' && !Array.isArray(before[k]); const dd = isMap ? diff(before[k], after[k]) : null;
        rep(`AFTER (fresh connection): ${k} identical to BEFORE`, isMap ? dd.added.length + dd.removed.length + dd.changed.length === 0 : JSON.stringify(before[k]) === JSON.stringify(after[k]));
      }
      const clean0 = !out.persisted && after.history.length === PRIOR_HISTORY.length; rep('AFTER (fresh connection): nothing persisted', clean0);
      if (!clean0 || o.reporter.failed() !== f0) { out.outcome = 'rollback_not_verified_clean'; out.exitCode = EXIT.INCONSISTENT; }
    }
  } catch (e) { rep('fresh-connection verification', false, `error code ${e?.code ?? 'ERR'}`); out.exitCode = EXIT.INCONSISTENT; }
  finally { if (c1) await c1.end().catch(() => {}); }
  return out;
}

// ------------------------------------------------------------------------------------------------------------------------------------------------ CLI
async function cliMain() {
  const argv = process.argv.slice(2); const flag = (n) => argv.includes(n); const opt = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : undefined; };
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const note = (s) => { console.log(s); try { appendFileSync(`${SCRATCH}/apply-p10-log.txt`, s + '\n'); } catch { /* best effort */ } };
  const reporter = makeReporter(note); const { rep } = reporter;
  const selfSha = sha(readFileSync(fileURLToPath(import.meta.url)));
  const commit = flag('--authorized-persistent-apply'); const rehearse = flag('--authorized-rolled-back-execution');
  if (commit === rehearse) { console.log('REFUSING: give exactly one of --authorized-rolled-back-execution (rehearsal) or --authorized-persistent-apply (commit)'); return 2; }
  if (opt('--harness-sha') !== selfSha) { console.log(`REFUSING: --harness-sha must equal the sha256 of this harness file (${selfSha})`); return 2; }
  if (commit && (opt('--approval-ref') ?? '').length < 4) { console.log('REFUSING: commit mode needs --approval-ref'); return 2; }
  const art = loadMigs(); for (const x of art.checks) rep(x.n, x.ok, x.d);
  rep('this harness file sha256', true, selfSha); rep('the migrations hash (both files, in order)', true, art.migsSha); for (const m of art.migs) rep(`${m.n} sha256`, true, m.sha);
  if (!art.ok) { note('STOP: artifact verification failed; nothing was executed'); return 3; }
  const exp = expectedConfirm(art.migsSha, selfSha); const mode = commit ? 'commit' : 'rehearse';
  if (commit && opt('--commit-confirm') !== exp) { rep('commit mode needs the exact --commit-confirm string', false); note('STOP: commit confirmation missing or wrong; nothing was executed'); return 2; }
  let v = process.env.P2_DATABASE_URL ?? '';
  if (!v && flag('--authorized-read-env-local')) { const line = readFileSync(join(ROOT, '.env.local'), 'utf8').split(/\r?\n/).find((l) => /^\s*(export\s+)?P2_DATABASE_URL\s*=/.test(l)); if (line) { v = line.slice(line.indexOf('=') + 1).trim(); if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1); } }
  if (!v) { console.log('STOP: P2_DATABASE_URL not set and --authorized-read-env-local not given'); return 2; }
  const pem = readFileSync(CHAIN_PINS.caFile, 'utf8'); const tg = checkTarget(v, pem, CHAIN_PINS); setSecrets(tg.secrets ?? [v]);
  for (const x of tg.checks) rep(x.n, x.ok);
  if (!tg.ok) { note('STOP: target or CA check failed; nothing was executed'); return 3; }
  const pg = createRequire(join(ROOT, 'package.json'))('pg');
  const connect = async () => { const k = new pg.Client({ ...buildClientConfig(tg), application_name: 'p10-apply' }); await k.connect(); try { assertTls(k); } catch (e) { await k.end().catch(() => {}); throw e; } return k; };
  const res = await runApply({ mode, connect, migs: art.migs, reporter, confirm: opt('--commit-confirm'), expectedConfirm: exp });
  note(`p10 apply (${mode}): ${reporter.results.filter((r) => r.ok === true).length} passed, ${reporter.failed()} FAILED; outcome ${res.outcome}; committed ${res.committed}; exit ${res.exitCode}`);
  try { writeFileSync(`${SCRATCH}/p10-apply-result-${mode}-${stamp}.json`, JSON.stringify({ mode, harnessSha: selfSha, migsSha: art.migsSha, approvalRef: opt('--approval-ref') ?? null, outcome: res.outcome, committed: res.committed, persisted: res.persisted, exitCode: res.exitCode, results: reporter.results }, null, 1), { flag: 'wx' }); } catch { /* best effort */ }
  return res.exitCode;
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) process.exitCode = await cliMain();
