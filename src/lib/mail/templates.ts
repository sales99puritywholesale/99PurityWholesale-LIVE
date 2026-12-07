/**
 * Pure module (no server imports): the platform's e-mail layout and the application e-mails. Every value that came from a person (company, notes, staff remarks) is HTML-escaped,
 * so nothing typed into a form can inject markup or links. Each template returns a subject, an HTML body (table layout, inline styles, works in Gmail and Outlook) and a plain-text body.
 */
export type MailContent = { readonly subject: string; readonly html: string; readonly text: string };

export const esc = (v: unknown): string =>
  String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
/** One line of plain text: line breaks and control characters removed (used in subjects). */
const oneLine = (v: unknown, max = 120): string => String(v ?? '').replace(/[\r\n\t\u0000-\u001f]+/g, ' ').trim().slice(0, max);
/** Only absolute http(s) addresses are ever placed in a link. */
const safeUrl = (u: string): string => (/^https?:\/\/[^\s"'<>]+$/i.test(u) ? u : '');

type Row = readonly [label: string, value: string];
type Layout = { preheader: string; title: string; intro: string; rows?: readonly Row[]; paragraphs?: readonly string[]; button?: { label: string; url: string }; footnote?: string };

function layout(l: Layout): { html: string; text: string } {
  const url = l.button ? safeUrl(l.button.url) : '';
  const rows = (l.rows ?? []).filter(([, v]) => String(v ?? '').trim() !== '');
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light only"><title>${esc(l.title)}</title></head>
<body style="margin:0;padding:0;background:#F3F5FA;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(l.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F3F5FA;"><tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">
<tr><td align="center" style="padding:0 0 20px;font-family:Arial,Helvetica,sans-serif;"><div style="font-size:12px;letter-spacing:3px;text-transform:uppercase;color:#0B6F7B;font-weight:bold;">Wholesale Portal</div><div style="font-size:26px;font-weight:bold;color:#0B0F14;margin-top:6px;">99 Purity Wholesale</div></td></tr>
<tr><td style="background:#FFFFFF;border:1px solid #E6EAF1;border-radius:16px;padding:32px;font-family:Arial,Helvetica,sans-serif;">
<h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;color:#0B0F14;">${esc(l.title)}</h1>
<p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#344054;">${esc(l.intro)}</p>
${rows.length ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 16px;border-top:1px solid #E6EAF1;">${rows.map(([k, v]) => `<tr><td style="padding:9px 12px 9px 0;border-bottom:1px solid #E6EAF1;font-size:13px;color:#667085;width:38%;vertical-align:top;">${esc(k)}</td><td style="padding:9px 0;border-bottom:1px solid #E6EAF1;font-size:14px;color:#0B0F14;vertical-align:top;white-space:pre-wrap;">${esc(v)}</td></tr>`).join('')}</table>` : ''}
${(l.paragraphs ?? []).map((p) => `<p style="margin:0 0 16px;font-size:14px;line-height:1.7;color:#344054;">${esc(p)}</p>`).join('')}
${url ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 20px;"><tr><td align="center" bgcolor="#4FC3D0" style="border-radius:999px;"><a href="${esc(url)}" style="display:inline-block;padding:14px 32px;font-family:Arial,Helvetica,sans-serif;font-size:15px;font-weight:bold;color:#0B0F14;text-decoration:none;border-radius:999px;">${esc(l.button!.label)}</a></td></tr></table>` : ''}
${l.footnote ? `<p style="margin:0;font-size:13px;line-height:1.6;color:#667085;">${esc(l.footnote)}</p>` : ''}
</td></tr>
<tr><td align="center" style="padding:20px 8px 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.6;color:#98A2B3;">99 Purity Wholesale &middot; Research use only &middot; Not for human consumption<br>Questions? Reply to this email or write to sales@99puritywholesale.com</td></tr>
</table></td></tr></table></body></html>`;
  const text = [
    l.title, '', l.intro, '',
    ...rows.map(([k, v]) => `${k}: ${v}`), ...(rows.length ? [''] : []),
    ...(l.paragraphs ?? []).flatMap((p) => [p, '']),
    ...(url ? [`${l.button!.label}: ${url}`, ''] : []),
    ...(l.footnote ? [l.footnote, ''] : []),
    '99 Purity Wholesale - Research use only - Not for human consumption',
  ].join('\n');
  return { html, text };
}

export type ApplicationMailData = {
  company: string; contactName: string; contactEmail: string; phone?: string; website?: string; businessType?: string; state?: string; monthlyVolume?: string; products?: string; notes?: string;
};

/** To the team: a new application is waiting. */
export function applicationReceivedTeam(d: ApplicationMailData, adminUrl: string): MailContent {
  const l = layout({
    preheader: `New wholesale application from ${oneLine(d.company, 60)}`,
    title: 'New wholesale application',
    intro: 'A new application is waiting for review in the operations portal.',
    rows: [['Company', d.company], ['Contact', d.contactName], ['Email', d.contactEmail], ['Phone', d.phone ?? ''], ['Website', d.website ?? ''], ['Business type', d.businessType ?? ''], ['State', d.state ?? ''],
      ['Monthly volume', d.monthlyVolume ?? ''], ['Products of interest', d.products ?? ''], ['Notes', d.notes ?? '']],
    button: { label: 'Review application', url: adminUrl },
  });
  return { subject: `New wholesale application: ${oneLine(d.company, 80)}`, ...l };
}

/** To the applicant: we got it. */
export function applicationReceivedApplicant(d: { contactName: string; company: string }): MailContent {
  const l = layout({
    preheader: 'We received your wholesale application.',
    title: 'We received your application',
    intro: `Hello ${oneLine(d.contactName, 80)}, thank you for applying for a wholesale account for ${oneLine(d.company, 100)}.`,
    paragraphs: ['Our team reviews every application before an account is opened. We will email you as soon as it has been reviewed. You do not need to do anything else.'],
    footnote: 'If you did not send this application, please reply to this email.',
  });
  return { subject: 'We received your wholesale application', ...l };
}

/** To the applicant: approved. */
export function applicationApproved(d: { contactName: string; company: string; note?: string }, loginUrl: string): MailContent {
  const l = layout({
    preheader: 'Your wholesale account has been approved.',
    title: 'Your wholesale account is approved',
    intro: `Hello ${oneLine(d.contactName, 80)}, good news: the application for ${oneLine(d.company, 100)} has been approved and your account is open.`,
    paragraphs: [...(d.note ? [`Note from our team: ${oneLine(d.note, 300)}`] : []), 'Sign in with the email address and password you created. You will see the catalog, your pricing and the fulfillment setup steps.'],
    button: { label: 'Sign in to the portal', url: loginUrl },
  });
  return { subject: 'Your 99 Purity Wholesale account is approved', ...l };
}

/** To the applicant: not approved. */
export function applicationRejected(d: { contactName: string; company: string; note?: string }): MailContent {
  const l = layout({
    preheader: 'An update on your wholesale application.',
    title: 'An update on your application',
    intro: `Hello ${oneLine(d.contactName, 80)}, thank you for your interest in a wholesale account for ${oneLine(d.company, 100)}.`,
    paragraphs: ['After review, we are not able to open an account at this time.', ...(d.note ? [`Note from our team: ${oneLine(d.note, 300)}`] : []), 'If you would like to know more, or have new information to share, reply to this email and we will be glad to take another look.'],
  });
  return { subject: 'An update on your wholesale application', ...l };
}
