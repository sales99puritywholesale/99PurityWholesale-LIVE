import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Building2, CheckCircle2, Pencil, StickyNote, ChevronLeft, ChevronRight, Clock3, ExternalLink, FileText, Flag, History, Hourglass, MessageSquare, Undo2, User, XCircle } from 'lucide-react';
import type { ReactNode } from 'react';
import { requireStaffCapability } from '@/lib/portal/staff-gate';
import { getStaffAccessContext } from '@/lib/portal/staff-access';
import { evaluateCapability } from '@/lib/portal/permissions/evaluate';
import { adminApplicationNotes, adminApplicationsList, adminAuditList } from '@/lib/portal/admin-ops/server';
import { BUSINESS_TYPES, BUSINESS_TYPE_LABELS, suggestOrgCode } from '@/lib/portal/admin-ops/model';
import { parseIntake, PRIORITY_LABEL } from '@/lib/portal/admin-ops/intake';
import { uuid } from '@/lib/portal/admin-ops/schemas';
import { messageFor } from '@/lib/portal/commerce/messages';
import { Flash, type Sp } from '@/components/portal/commerce-ui';
import { initials, tone } from '@/components/portal/admin/avatar';
import { AppMoreActions } from '@/components/portal/admin/app-more-actions';
import { AppProgress, type ProgressStep } from '@/components/portal/admin/app-progress';
import { DialogButton } from '@/components/portal/admin/dialog-button';
import { Reveal } from '@/components/portal/admin/motion';
import { OrgDetailTabs, type OrgTab } from '@/components/portal/admin/org-detail-tabs';
import { addApplicationNoteAction, reviewApplicationAction, updateApplicationAction } from '../../ops-actions';
import { Select } from '@/components/portal/ui/select';

export const metadata: Metadata = { title: 'Application' };

const card = 'rounded-2xl border border-white/70 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.05)]';
const input = 'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-shadow placeholder:text-slate-400 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100';
const lab = 'block text-xs font-semibold text-slate-600';
const STATUS = {
  new: { label: 'Pending Review', cls: 'bg-sky-100 text-sky-700', Icon: Clock3 },
  in_review: { label: 'In Review', cls: 'bg-amber-100 text-amber-700', Icon: Hourglass },
  approved: { label: 'Approved', cls: 'bg-emerald-100 text-emerald-700', Icon: CheckCircle2 },
  rejected: { label: 'Rejected', cls: 'bg-rose-100 text-rose-700', Icon: XCircle },
} as const;
const pretty = (iso: string) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const when = (iso: string) => `${iso.slice(0, 10)} ${iso.slice(11, 16)} UTC`;

const Head = ({ icon, title, aside }: { icon: ReactNode; title: string; aside?: ReactNode }) => (
  <div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600">{icon}</span><h2 className="font-portal-heading text-lg font-bold text-slate-900">{title}</h2>{aside && <span className="ml-auto">{aside}</span>}</div>
);
const Rows = ({ rows }: { rows: readonly (readonly [string, ReactNode])[] }) => (
  <dl className="mt-3 divide-y divide-slate-100 text-sm">
    {rows.map(([k, v]) => <div key={k} className="grid grid-cols-[9rem_1fr] gap-3 py-2.5"><dt className="text-slate-500">{k}</dt><dd className="min-w-0 break-words font-medium text-slate-900">{v}</dd></div>)}
  </dl>
);

export default async function Page({ params, searchParams }: { params: { id: string }; searchParams: Sp }) {
  const path = `/hq-x7k4/applications/${params.id}`;
  await requireStaffCapability(path, 'applications.read.basic');
  if (!uuid.safeParse(params.id).success) notFound();
  const res = await adminApplicationsList(null);
  if (!res.ok) return <p role="alert" className="text-sm text-red-700">{messageFor(res.code)}</p>;
  const list = res.data.applications;
  const idx = list.findIndex((a) => a.id === params.id);
  if (idx < 0) notFound();
  const a = list[idx]!;
  const canSeeContact = res.data.can_see_contact;
  const ctx = await getStaffAccessContext();
  const canReview = evaluateCapability(ctx, 'applications.review').allowed;
  const canAudit = evaluateCapability(ctx, 'audit.read').allowed;
  const newer = idx > 0 ? list[idx - 1] : undefined;
  const older = idx < list.length - 1 ? list[idx + 1] : undefined;
  const s = STATUS[a.status];
  const open = a.status === 'new' || a.status === 'in_review';
  const appId = `APP-${a.id.slice(0, 8).toUpperCase()}`;
  const hidden = (<><input type="hidden" name="id" value={a.id} /><input type="hidden" name="returnTo" value={path} /></>);

  const notesRes = await adminApplicationNotes(a.id);
  const auditRes = canAudit ? await adminAuditList('staff.application', null) : null;
  const events = (auditRes?.ok ? auditRes.data.events : []).filter((e) => e.subject_type === 'application' && e.subject_id === a.id);

  // progress
  const steps: ProgressStep[] = [
    { label: 'Submitted', sub: pretty(a.created_at), state: 'done' },
    { label: 'Under Review', sub: a.status === 'in_review' ? 'Current' : a.status === 'new' ? 'Waiting' : 'Done', state: open ? 'current' : 'done' },
    { label: 'Decision', sub: a.reviewed_at ? `${a.status === 'approved' ? 'Approved' : 'Rejected'} ${pretty(a.reviewed_at)}` : '—', state: a.status === 'approved' ? 'done' : a.status === 'rejected' ? 'bad' : 'todo' },
    { label: 'Organization', sub: a.organization_id ? 'Created' : '—', state: a.organization_id ? 'done' : 'todo' },
  ];

  const progress = (
    <section className={card}><h2 className="font-portal-heading text-lg font-bold text-slate-900">Application Progress</h2><div className="mt-5 pb-1"><AppProgress steps={steps} /></div></section>
  );

  const editBtn = canReview && canSeeContact ? (
    <DialogButton label="Edit" icon={<Pencil aria-hidden="true" className="h-3.5 w-3.5" />} title="Edit application details" description="Applicant name, phone, website and business type can be updated at any time, including after a decision. Company name and e-mail are locked." className="rounded-full border border-slate-200 bg-white px-4 py-1.5 text-sm font-semibold text-slate-800 shadow-sm transition-all hover:-translate-y-0.5 hover:border-cyan-300 hover:shadow">
      <form action={updateApplicationAction} className="space-y-3">
        <input type="hidden" name="id" value={a.id} />
        <label className={lab}>Full name<input name="contactName" required maxLength={120} defaultValue={a.contact_name ?? ''} className={`${input} mt-1.5 font-normal`} /></label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className={lab}>Phone <span className="font-normal text-slate-400">(optional)</span><input name="phone" maxLength={40} defaultValue={a.phone ?? ''} className={`${input} mt-1.5 font-normal`} /></label>
          <label className={lab}>Website <span className="font-normal text-slate-400">(optional)</span><input name="website" maxLength={200} defaultValue={a.website ?? ''} placeholder="https://" className={`${input} mt-1.5 font-normal`} /></label>
        </div>
        <label className={lab}>Business type
          <Select name="businessType" defaultValue={a.business_type ?? ''} className={`${input} mt-1.5 font-normal`}>
            <option value="">Not set</option>
            {BUSINESS_TYPES.map((b) => <option key={b} value={b}>{BUSINESS_TYPE_LABELS[b]}</option>)}
          </Select>
        </label>
        <p className="text-xs text-slate-500">Company: <strong className="font-semibold text-slate-700">{a.company_name}</strong> · E-mail: <strong className="font-semibold text-slate-700">{a.contact_email}</strong> (locked)</p>
        <button type="submit" className="w-full rounded-full bg-gradient-to-r from-cyan-500 to-sky-500 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(6,182,212,0.30)] transition-all hover:-translate-y-0.5">Save changes</button>
      </form>
    </DialogButton>
  ) : null;

  const applicant = (
    <section className={card}>
      <Head icon={<User aria-hidden="true" className="h-[18px] w-[18px]" />} title="Applicant Information" aside={editBtn} />
      {canSeeContact ? (
        <Rows rows={[
          ['Full Name', a.contact_name ?? '—'],
          ['Email', a.contact_email ? <a className="text-cyan-700 hover:underline" href={`mailto:${a.contact_email}`}>{a.contact_email}</a> : '—'],
          ['Phone', a.phone ?? '—'],
          ['Website', a.website ? (/^https?:\/\//i.test(a.website) ? <a className="inline-flex items-center gap-1 text-cyan-700 hover:underline" href={a.website} target="_blank" rel="noopener noreferrer">{a.website}<ExternalLink aria-hidden="true" className="h-3.5 w-3.5" /></a> : a.website) : '—'],
        ]} />
      ) : <p className="mt-3 text-sm text-slate-500">Contact details are hidden for your role.</p>}
    </section>
  );

  const intake = canSeeContact ? parseIntake(a.message) : null;
  const PRI = { high: 'bg-rose-100 text-rose-700', medium: 'bg-amber-100 text-amber-700', standard: 'bg-slate-100 text-slate-600' } as const;
  const business = (
    <section className={card}>
      <Head icon={<Building2 aria-hidden="true" className="h-[18px] w-[18px]" />} title="Business Information" aside={editBtn} />
      <Rows rows={[
        ['Company', a.company_name],
        ['Business Type', a.business_type ? <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">{BUSINESS_TYPE_LABELS[a.business_type]}</span> : intake?.businessType ?? '—'],
        ['Submitted', pretty(a.created_at)],
        ['Application ID', <span key="id" className="font-portal-mono text-[13px]">{appId}</span>],
      ]} />
    </section>
  );

  const message = (
    <section className={card}>
      <Head icon={<MessageSquare aria-hidden="true" className="h-[18px] w-[18px]" />} title="Message from the Applicant" />
      {a.message && canSeeContact ? (
        <>
          {intake && (
            <dl className="mt-3 grid gap-x-8 gap-y-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
              {([['Business type', intake.businessType], ['State', intake.state], ['Expected monthly volume', intake.volume], ['Preferred contact', intake.contactMethod], ['Products of interest', intake.products], ['Research-use attestation', intake.attested ? 'Accepted' : 'Not recorded'], ['Notes from the applicant', intake.notes]] as const).map(([k, v]) => (
                <div key={k} className={k === 'Products of interest' || k === 'Notes from the applicant' ? 'sm:col-span-2' : undefined}><dt className="text-xs font-medium text-slate-500">{k}</dt><dd className="mt-0.5 whitespace-pre-wrap font-medium text-slate-900">{v ?? '—'}</dd></div>
              ))}
            </dl>
          )}
          {intake?.priority && <p className="mt-3 text-sm text-slate-600"><span className={`mr-2 rounded-full px-2.5 py-0.5 text-xs font-semibold ${PRI[intake.priority]}`}>{PRIORITY_LABEL[intake.priority]} priority</span>based on the expected monthly volume.</p>}
          {intake ? <details className="mt-3 text-sm"><summary className="cursor-pointer text-xs font-semibold text-slate-500 hover:text-slate-700">Original message</summary><p className="mt-2 whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-slate-800">{a.message}</p></details> : <p className="mt-3 whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm text-slate-800">{a.message}</p>}
        </>
      ) : <p className="mt-3 text-sm text-slate-500">{canSeeContact ? 'The applicant did not leave a message.' : 'Hidden for your role.'}</p>}
    </section>
  );

  const decision = (
    <section className={card}>
      <Head icon={<Flag aria-hidden="true" className="h-[18px] w-[18px]" />} title="Application Decision" />
      <div className="mt-4 flex items-center justify-between text-sm"><span className="font-semibold text-slate-900">Current Status</span><span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${s.cls}`}><s.Icon aria-hidden="true" className="h-3.5 w-3.5" />{s.label}</span></div>
      {open && canReview ? (
        <>
          <p className="mt-3 text-[13px] text-slate-500">Review the application and take an action.</p>
          <div className="mt-3 space-y-3">
            <DialogButton
              label={<span className="flex items-start gap-3 text-left"><CheckCircle2 aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" /><span><span className="block text-sm font-bold text-emerald-700">Approve Application</span><span className="block text-xs font-normal text-slate-600">Approve and create a customer organization.</span></span></span>}
              title="Approve application" description="Creates the organization on prepay terms. If the contact already has a confirmed account, they become its owner. The applicant is e-mailed."
              className="w-full rounded-xl border border-emerald-100 bg-emerald-50/70 px-4 py-3 transition-all hover:-translate-y-0.5 hover:shadow-md">
              <form action={reviewApplicationAction} className="space-y-3">
                {hidden}<input type="hidden" name="decision" value="approve" />
                <label className={lab}>Organization code<input name="orgCode" required maxLength={20} defaultValue={suggestOrgCode(a.company_name)} className={`${input} mt-1.5 font-normal`} /></label>
                <label className={lab}>Note <span className="font-normal text-slate-400">(optional)</span><input name="note" maxLength={300} className={`${input} mt-1.5 font-normal`} /></label>
                <button type="submit" className="w-full rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-emerald-500">Approve and create organization</button>
              </form>
            </DialogButton>
            <form action={reviewApplicationAction}>
              {hidden}<input type="hidden" name="decision" value={a.status === 'new' ? 'in_review' : 'pending'} />
              <button type="submit" className="flex w-full items-start gap-3 rounded-xl border border-sky-100 bg-sky-50/70 px-4 py-3 text-left transition-all hover:-translate-y-0.5 hover:shadow-md">
                {a.status === 'new' ? <Hourglass aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-sky-600" /> : <Undo2 aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-sky-600" />}
                <span><span className="block text-sm font-bold text-sky-700">{a.status === 'new' ? 'Mark as In Review' : 'Move back to Pending'}</span><span className="block text-xs text-slate-600">{a.status === 'new' ? 'Start reviewing this application.' : 'Put it back in the pending queue.'}</span></span>
              </button>
            </form>
            <DialogButton
              label={<span className="flex items-start gap-3 text-left"><XCircle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" /><span><span className="block text-sm font-bold text-rose-700">Reject Application</span><span className="block text-xs font-normal text-slate-600">Reject with a required reason (kept in audit log).</span></span></span>}
              title="Reject application" description="The reason is kept in the audit log and e-mailed to the applicant."
              className="w-full rounded-xl border border-rose-100 bg-rose-50/70 px-4 py-3 transition-all hover:-translate-y-0.5 hover:shadow-md">
              <form action={reviewApplicationAction} className="space-y-3">
                {hidden}<input type="hidden" name="decision" value="reject" />
                <label className={lab}>Reason <span className="font-normal text-rose-500">(required)</span><input name="note" required maxLength={300} className={`${input} mt-1.5 font-normal`} /></label>
                <button type="submit" className="w-full rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-rose-500">Reject application</button>
              </form>
            </DialogButton>
          </div>
        </>
      ) : (
        <div className="mt-3 space-y-2 text-sm text-slate-600">
          {open ? <p>You can view this application but not decide it.</p> : <p>This application has been {a.status === 'approved' ? 'approved' : 'rejected'}{a.reviewed_at ? ` on ${pretty(a.reviewed_at)}` : ''}. The decision is final.</p>}
          {a.organization_id && <p><Link className="inline-flex items-center gap-1.5 font-semibold text-cyan-700 hover:underline" href={`/hq-x7k4/organizations/${a.organization_id}`}><Building2 aria-hidden="true" className="h-4 w-4" />Open the organization</Link></p>}
        </div>
      )}
    </section>
  );

  const notes = notesRes.ok ? notesRes.data.notes : null;
  const internal = (
    <section className={card}>
      <Head icon={<StickyNote aria-hidden="true" className="h-[18px] w-[18px]" />} title="Internal Review" aside={notes ? <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">{notes.length} note{notes.length === 1 ? '' : 's'}</span> : null} />
      <p className="mt-3 text-sm font-semibold text-slate-900">Admin Notes</p>
      <p className="text-xs text-slate-500">Only staff can see these. Notes cannot be edited or deleted.</p>
      {canReview ? (
        <form action={addApplicationNoteAction} className="mt-3 space-y-2.5">
          <input type="hidden" name="id" value={a.id} />
          <textarea name="body" required rows={3} maxLength={2000} placeholder="Add a note about this application..." className={`${input} resize-y`} />
          <button type="submit" className="w-full rounded-full bg-gradient-to-r from-cyan-500 to-sky-500 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(6,182,212,0.30)] transition-all hover:-translate-y-0.5">Add note</button>
        </form>
      ) : null}
      {notes === null ? (
        <p className="mt-4 rounded-xl bg-slate-50 p-3 text-sm text-slate-500">Notes are not available yet. They turn on once the latest database update has been applied.</p>
      ) : notes.length === 0 ? (
        <p className="mt-4 text-sm text-slate-500">No notes yet.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {notes.map((n) => (
            <li key={n.id} className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5">
              <p className="whitespace-pre-wrap text-sm text-slate-800">{n.body}</p>
              <p className="mt-2 text-xs text-slate-500">{n.author ?? 'Staff member'} · {when(n.created_at)}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );

  const note = (
    <section className={card}>
      <Head icon={<FileText aria-hidden="true" className="h-[18px] w-[18px]" />} title="Review Note" />
      {a.review_note ? <p className="mt-3 whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm text-slate-800">{a.review_note}</p> : <p className="mt-3 text-sm text-slate-500">{open ? 'No review note yet. A note is saved when you approve or reject.' : 'No note was left with the decision.'}</p>}
      {a.reviewed_at && <p className="mt-2 text-xs text-slate-500">Decided {pretty(a.reviewed_at)}</p>}
    </section>
  );

  const timeline: { at: string; title: string; detail?: string }[] = [
    { at: a.created_at, title: 'Application submitted' },
    ...(a.reviewed_at ? [{ at: a.reviewed_at, title: a.status === 'approved' ? 'Approved' : 'Rejected', ...(a.review_note ? { detail: a.review_note } : {}) }] : []),
  ];
  const history = (
    <div className="grid gap-5 lg:grid-cols-2">
      <section className={card}>
        <Head icon={<History aria-hidden="true" className="h-[18px] w-[18px]" />} title="Timeline" />
        <ol className="mt-4 space-y-4 border-l-2 border-slate-100 pl-5">
          {timeline.map((t) => <li key={t.title} className="relative"><span aria-hidden="true" className="absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-white bg-cyan-500 ring-2 ring-cyan-100" /><p className="text-sm font-semibold text-slate-900">{t.title}</p><p className="text-xs text-slate-500">{when(t.at)}</p>{t.detail && <p className="mt-1 text-sm text-slate-700">{t.detail}</p>}</li>)}
        </ol>
      </section>
      <section className={card}>
        <Head icon={<History aria-hidden="true" className="h-[18px] w-[18px]" />} title="Audit Trail" />
        {!canAudit ? <p className="mt-3 text-sm text-slate-500">The audit trail is visible to staff with audit access.</p> : events.length === 0 ? <p className="mt-3 text-sm text-slate-500">No audit entries for this application among the most recent 150.</p> : (
          <ul className="mt-3 divide-y divide-slate-100 text-sm">
            {events.map((e) => <li key={e.id} className="py-2.5"><div className="flex flex-wrap items-center gap-2"><span className="text-xs text-slate-500">{when(e.occurred_at)}</span><span className="font-semibold text-slate-900">{e.action}</span><span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${e.outcome === 'success' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{e.outcome}</span></div>{Object.keys(e.detail).length > 0 && <p className="mt-1 break-all font-portal-mono text-[11px] text-slate-500">{JSON.stringify(e.detail)}</p>}</li>)}
          </ul>
        )}
      </section>
    </div>
  );

  const overview = (
    <div className="grid gap-5 lg:grid-cols-[1fr_22rem]">
      <div className="space-y-5">
        {progress}
        <div className="grid gap-5 xl:grid-cols-2">{applicant}{business}</div>
        {message}
      </div>
      <div className="space-y-5">{decision}{internal}{note}</div>
    </div>
  );

  const ic = 'h-4 w-4';
  const tabs: OrgTab[] = [
    { id: 'overview', label: 'Overview', icon: <FileText aria-hidden="true" className={ic} /> },
    { id: 'review', label: 'Review & Notes', icon: <MessageSquare aria-hidden="true" className={ic} /> },
    { id: 'history', label: 'History', icon: <History aria-hidden="true" className={ic} /> },
  ];
  const panels: Record<string, ReactNode> = {
    overview,
    review: <div className="grid gap-5 lg:grid-cols-[1fr_22rem]"><div className="space-y-5">{internal}{note}{message}</div>{decision}</div>,
    history,
  };

  const arrow = 'flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition-all hover:-translate-y-0.5 hover:border-cyan-300 hover:text-cyan-700 hover:shadow';
  return (
    <div className="space-y-5">
      <Flash sp={searchParams} stepUpNext={path} />
      <Reveal>
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-slate-500"><Link href="/hq-x7k4/applications" className="hover:text-slate-900">Applications</Link><ChevronRight aria-hidden="true" className="h-3.5 w-3.5" /><span className="text-slate-700">Application Details</span></nav>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4">
            <span aria-hidden="true" className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-lg font-bold ${tone(a.company_name)}`}>{initials(a.company_name)}</span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-3"><h1 className="font-portal-heading text-[30px] font-extrabold leading-tight tracking-tight text-slate-900">{a.company_name}</h1><span className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-sm font-semibold ${s.cls}`}><s.Icon aria-hidden="true" className="h-4 w-4" />{s.label}</span></div>
              <p className="text-sm text-slate-500">Application ID: {appId} · Submitted {pretty(a.created_at)}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <AppMoreActions email={canSeeContact ? a.contact_email : null} website={canSeeContact ? a.website : null} organizationId={a.organization_id} />
            {newer ? <Link href={`/hq-x7k4/applications/${newer.id}`} prefetch={false} aria-label="Newer application" className={arrow}><ChevronLeft aria-hidden="true" className="h-5 w-5" /></Link> : <span aria-hidden="true" className={`${arrow} opacity-40`}><ChevronLeft className="h-5 w-5" /></span>}
            {older ? <Link href={`/hq-x7k4/applications/${older.id}`} prefetch={false} aria-label="Older application" className={arrow}><ChevronRight aria-hidden="true" className="h-5 w-5" /></Link> : <span aria-hidden="true" className={`${arrow} opacity-40`}><ChevronRight className="h-5 w-5" /></span>}
          </div>
        </div>
      </Reveal>
      <Reveal delay={0.08}><OrgDetailTabs tabs={tabs} panels={panels} /></Reveal>
    </div>
  );
}
