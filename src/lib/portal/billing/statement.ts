// Pure module: reads a bank or Zelle CSV export and matches its incoming lines against reported payments. A match is only a hint; staff still confirm.

export type StatementLine = { date: string; cents: number; text: string };
export type Match = { level: 'found' | 'possible'; line: StatementLine };
export type Matchable = { payment_id: string; status: string; claimed_cents: number; confirmed_cents: number | null; reference: string | null; sent_on: string | null; received_on?: string | null; created_at: string; invoice_number: string; organization_name: string };

const MAX_LINES = 5000;
const DAYS = 7;

export function parseCsv(input: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  const text = input.replace(/^﻿/, '');
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i]!;
    if (quoted) {
      if (ch !== '"') cell += ch;
      else if (text[i + 1] === '"') { cell += '"'; i += 1; } else quoted = false;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i += 1;
      row.push(cell); cell = '';
      rows.push(row); row = [];
    } else cell += ch;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim() !== ''));
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const ymd = (y: number, m: number, d: number): string | null => (m >= 1 && m <= 12 && d >= 1 && d <= 31 ? `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}` : null);

/** ISO, US month/day/year, or "Dec 6, 2026". */
export function parseDate(v: string): string | null {
  const s = v.trim();
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s);
  if (m) return ymd(+m[1]!, +m[2]!, +m[3]!);
  m = /^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})\b/.exec(s);
  if (m) return ymd(m[3]!.length === 2 ? 2000 + +m[3]! : +m[3]!, +m[1]!, +m[2]!);
  m = /^([A-Za-z]{3})[a-z]* (\d{1,2}),? (\d{4})/.exec(s);
  if (m) return ymd(+m[3]!, MONTHS.indexOf(m[1]!.toLowerCase()) + 1, +m[2]!);
  return null;
}

/** "$1,234.50", "+ $25", "(40.00)" or "-40". Money going out is negative. */
export function parseMoney(v: string): number | null {
  const s = v.replace(/[$,\s]|USD/gi, '');
  const m = /^(\()?([+-])?(\d+(?:\.\d{1,2})?)\)?$/.exec(s);
  if (!m) return null;
  const cents = Math.round(Number(m[3]) * 100);
  return m[1] || m[2] === '-' ? -cents : cents;
}

/** Finds the header row, then keeps incoming lines only. Returns an error text when the file has no date and amount columns. */
export function readStatement(csv: string): { lines: StatementLine[] } | { error: string } {
  const rows = parseCsv(csv);
  const norm = rows.slice(0, 15).map((r) => r.map((c) => c.trim().toLowerCase()));
  const dateAt = (r: string[]) => r.findIndex((c) => /date/.test(c));
  const amountAt = (r: string[]) => { const credit = r.findIndex((c) => /^(credit|deposit)s?( amount)?$/.test(c)); return credit >= 0 ? credit : r.findIndex((c) => /amount/.test(c)); };
  const head = norm.findIndex((r) => dateAt(r) >= 0 && amountAt(r) >= 0);
  if (head < 0) return { error: 'No date and amount columns found. Export the statement as CSV with column headings.' };
  const d = dateAt(norm[head]!);
  const a = amountAt(norm[head]!);
  const lines: StatementLine[] = [];
  for (const r of rows.slice(head + 1)) {
    const date = parseDate(r[d] ?? '');
    const cents = parseMoney(r[a] ?? '');
    if (date && cents !== null && cents > 0) lines.push({ date, cents, text: r.filter((_, i) => i !== d && i !== a).join(' ').replace(/\s+/g, ' ').trim().slice(0, 300) });
    if (lines.length >= MAX_LINES) break;
  }
  return lines.length ? { lines } : { error: 'No incoming payments found in this file.' };
}

const squash = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const names = (p: Matchable, line: StatementLine): boolean => {
  const hay = squash(line.text);
  return [p.reference, p.invoice_number, p.organization_name].some((n) => !!n && squash(n).length >= 4 && hay.includes(squash(n)));
};
const near = (p: Matchable, line: StatementLine): boolean => Math.abs(Date.parse(line.date) - Date.parse((p.received_on ?? p.sent_on ?? p.created_at).slice(0, 10))) <= DAYS * 86_400_000;

/**
 * Same amount within a week. "found" also names the reference, invoice or company; "possible" is amount and date only.
 * Each statement line is used once, and already confirmed payments claim their lines first so the same money is not offered twice.
 */
export function matchPayments(payments: readonly Matchable[], lines: readonly StatementLine[]): Map<string, Match> {
  const used = new Set<number>();
  const out = new Map<string, Match>();
  const oldestFirst = [...payments].sort((a, b) => a.created_at.localeCompare(b.created_at));
  for (const status of ['confirmed', 'reported']) {
    for (const level of ['found', 'possible'] as const) {
      for (const p of oldestFirst) {
        if (p.status !== status || out.has(p.payment_id)) continue;
        const cents = status === 'confirmed' ? p.confirmed_cents : p.claimed_cents;
        const i = lines.findIndex((l, n) => !used.has(n) && l.cents === cents && near(p, l) && (level === 'possible' || names(p, l)));
        if (i >= 0) { used.add(i); out.set(p.payment_id, { level, line: lines[i]! }); }
      }
    }
  }
  return out;
}
