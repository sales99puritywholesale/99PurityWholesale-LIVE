'use client';

import { Atom, ChevronDown, CircleCheck, ExternalLink, FileText, FlaskConical, Layers, ShieldCheck, Snowflake, TestTube } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/portal/utils';
import { CARD } from './kit';

export type ProductDetailsData = {
  passport: ReadonlyArray<readonly [string, string]>;
  applicationProfile: string;
  qualityAssurance: string;
  qualityLoop: string;
  faqs: ReadonlyArray<{ q: string; a: string }>;
  researchHref: string;
};

const ICONS = { 'Compound name': Layers, 'CAS registry': Atom, 'Purity grade': ShieldCheck, 'Physical form': TestTube, 'Recommended storage': Snowflake, 'Intended use': FlaskConical } as const;
const TABS = [['specs', 'Specifications'], ['dossier', 'Research Dossier'], ['quality', 'Analytical Quality Assurance']] as const;
type Tab = (typeof TABS)[number][0];

/** An answer may carry links written as [label](url). */
const answer = (text: string) => text.split(/(\[[^\]]+\]\([^)]+\))/g).map((part, i) => {
  const m = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
  return m ? <a key={i} href={m[2]} target="_blank" rel="noopener noreferrer" className="text-cyan-700 underline underline-offset-2">{m[1]}</a> : part;
});

/** The written information of a product: specifications, research dossier and quality checks in tabs, with the questions beside them. */
export function ProductDetails({ data }: { data: ProductDetailsData }) {
  const [tab, setTab] = useState<Tab>('specs');
  return (
    <div className="grid items-start gap-5 lg:grid-cols-2">
      <div className="min-w-0 space-y-3">
        <section className={CARD}>
          <div role="tablist" aria-label="Product information" className="flex border-b border-slate-100">
            {TABS.map(([id, label]) => (
              <button key={id} type="button" role="tab" id={`tab-${id}`} aria-selected={tab === id} aria-controls={`panel-${id}`} onClick={() => setTab(id)}
                className={cn('-mb-px flex-auto border-b-2 px-1.5 pb-3 text-center text-xs font-semibold leading-tight transition-colors sm:text-[13px]', tab === id ? 'border-cyan-500 text-cyan-800' : 'border-transparent text-slate-500 hover:text-slate-800')}>
                {label}
              </button>
            ))}
          </div>
          <div role="tabpanel" id="panel-specs" aria-labelledby="tab-specs" hidden={tab !== 'specs'}>
            <dl className="mt-3">
              {data.passport.map(([label, value]) => {
                const Icon = ICONS[label as keyof typeof ICONS] ?? Layers;
                return (
                  <div key={label} className="grid grid-cols-[1fr_1.2fr] items-center gap-3 rounded-lg px-3 py-2.5 odd:bg-slate-50">
                    <dt className="flex items-center gap-2.5 text-[13px] font-semibold text-slate-700"><Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-cyan-600" />{label}</dt>
                    <dd className="break-words text-[13px] text-slate-700">{value}</dd>
                  </div>
                );
              })}
            </dl>
          </div>
          <div role="tabpanel" id="panel-dossier" aria-labelledby="tab-dossier" hidden={tab !== 'dossier'} className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600">
            <p>{data.applicationProfile}</p>
            <p>{data.qualityAssurance}</p>
          </div>
          <div role="tabpanel" id="panel-quality" aria-labelledby="tab-quality" hidden={tab !== 'quality'} className="mt-4 text-sm leading-relaxed text-slate-600">
            <p>{data.qualityLoop}</p>
            <ul className="mt-4 space-y-2 font-medium text-slate-700">
              {['HPLC purity verified', 'LC-MS mass checked', 'Nitrogen purged stability'].map((x) => (
                <li key={x} className="flex items-center gap-2.5 rounded-lg bg-cyan-50/60 px-3 py-2.5"><CircleCheck aria-hidden="true" className="h-4 w-4 shrink-0 text-cyan-600" />{x}</li>
              ))}
            </ul>
          </div>
        </section>
        <a href={data.researchHref} target="_blank" rel="noopener noreferrer" className={cn(CARD, 'flex items-center gap-3 bg-gradient-to-r from-cyan-50 to-sky-50 text-sm font-bold text-slate-800 transition-shadow hover:shadow-md')}>
          <FileText aria-hidden="true" className="h-5 w-5 shrink-0 text-cyan-700" />Read the research paper<ExternalLink aria-hidden="true" className="ml-auto h-4 w-4 shrink-0 text-cyan-700" />
        </a>
      </div>
      {data.faqs.length > 0 && (
        <section className={CARD}>
          <h2 className="font-portal-heading text-lg font-bold text-slate-900">Questions and answers</h2>
          <div className="mt-3 space-y-2">
            {data.faqs.map((f) => (
              <details key={f.q} className="group rounded-lg border border-slate-200 px-3 transition-colors open:border-cyan-200">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-2.5 text-[13px] font-medium text-slate-800 [&::-webkit-details-marker]:hidden">
                  {f.q}<ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 text-slate-500 transition-transform group-open:rotate-180" />
                </summary>
                <p className="pb-3 text-[13px] leading-relaxed text-slate-600">{answer(f.a)}</p>
              </details>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
