#!/usr/bin/env node
/**
 * Renames the URL path of the staff area (default "admin") everywhere it is hardcoded: route folder, links, redirects,
 * middleware/route policy, robots, next.config route patterns and the tests that assert them.
 *
 *   node scripts/rename-admin-path.mjs --to hq-x7k4            # apply
 *   node scripts/rename-admin-path.mjs --to hq-x7k4 --dry      # list what would change, touch nothing
 *   node scripts/rename-admin-path.mjs --from hq-x7k4 --to ops-9m2q   # rename again later
 *
 * Only the ROUTE is renamed. Roles, permission names, "area" props and the lib/portal/admin-* module folders keep their names.
 * This is obscurity, not authentication: the real protection is the session, MFA and the staff-role checks (and, later, Cloudflare).
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, execSync } from 'node:child_process';

const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : def;
};
const dry = args.includes('--dry');
const from = opt('from', 'admin').replace(/^\/+|\/+$/g, '');
const to = opt('to', '').replace(/^\/+|\/+$/g, '');
if (!to || !/^[a-z0-9][a-z0-9-]{2,40}$/.test(to)) {
  console.error('Usage: node scripts/rename-admin-path.mjs --to <new-slug> [--from <current-slug>] [--dry]\nSlug: lowercase letters, digits and hyphens, 3-41 chars.');
  process.exit(1);
}
if (['client', 'login', 'auth', 'api', 'products', 'blog', 'about', 'contact', 'services', 'locations', 'es', 'en'].includes(to)) {
  console.error(`"${to}" clashes with an existing route.`);
  process.exit(1);
}

const root = process.cwd();
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// "/admin" used as a path: not part of a longer word or another path segment ("@/lib/portal/admin-ops", "supabase/admin")
const pathRe = new RegExp(`(?<![A-Za-z0-9_.-])/${esc(from)}(?![A-Za-z0-9_-])`, 'g');
// alternation inside route regexes: (client|admin|login|auth)
const altRe = new RegExp(`client\\|${esc(from)}\\|login`, 'g');
// the same alternation written with escaped pipes inside a regex literal: client\|admin\|login
const altEscRe = new RegExp(`client\\\\\\|${esc(from)}\\\\\\|login`, 'g');
// URL-encoded in a query string: next=%2Fadmin
const encRe = new RegExp(`%2[Ff]${esc(from)}(?![A-Za-z0-9_-])`, 'g');
// path built from segments (tests read source files this way): '(portal)', 'admin'
const segRe = new RegExp(`(['"\`])\\(portal\\)\\1(\\s*,\\s*)(['"\`])${esc(from)}\\3`, 'g');

const tracked = execSync('git ls-files src tests next.config.mjs .env.example', { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).split('\n').filter(Boolean);
const TEXT = /\.(tsx?|mts|cts|mjs|cjs|js|json|css|env|example|md)$/;
const targets = tracked.filter((f) => TEXT.test(f) || f.endsWith('.env.example'));

let total = 0;
const changed = [];
for (const f of targets) {
  const abs = path.join(root, f);
  if (!fs.existsSync(abs)) continue;
  const before = fs.readFileSync(abs, 'utf8');
  let n = 0;
  const after = before
    .replace(pathRe, () => (n++, `/${to}`))
    .replace(altRe, () => (n++, `client|${to}|login`))
    .replace(altEscRe, () => (n++, `client\\|${to}\\|login`))
    .replace(encRe, () => (n++, `%2F${to}`))
    .replace(segRe, (_m, q1, sep, q2) => (n++, `${q1}(portal)${q1}${sep}${q2}${to}${q2}`));
  if (n) {
    total += n;
    changed.push([f, n]);
    if (!dry) fs.writeFileSync(abs, after);
  }
}

// route folder
const folder = path.join('src', 'app', '(portal)', from);
const newFolder = path.join('src', 'app', '(portal)', to);
let moved = false;
if (fs.existsSync(path.join(root, folder))) {
  if (fs.existsSync(path.join(root, newFolder))) {
    console.error(`Target folder ${newFolder} already exists, not moving.`);
    process.exit(1);
  }
  if (!dry) execFileSync('git', ['mv', folder, newFolder], { cwd: root, stdio: 'inherit' }); // no shell: the folder name contains parentheses
  moved = true;
}

console.log(`${dry ? '[dry run] ' : ''}/${from}  ->  /${to}`);
console.log(`${total} replacements in ${changed.length} files${moved ? `; route folder ${dry ? 'would move' : 'moved'}: ${folder} -> ${newFolder}` : ''}`);
if (dry) changed.sort((a, b) => b[1] - a[1]).slice(0, 60).forEach(([f, n]) => console.log(String(n).padStart(4), f));

// anything left over that still looks like the old route?
if (!dry) {
  const left = execSync(`git grep -nE "(^|[^A-Za-z0-9_.-])/${esc(from)}([^A-Za-z0-9_-]|$)" -- src tests next.config.mjs || true`, { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).trim();
  console.log(left ? `\nStill mentions /${from} (check these):\n${left}` : `\nNo remaining "/${from}" route references in src, tests or next.config.mjs.`);
}
